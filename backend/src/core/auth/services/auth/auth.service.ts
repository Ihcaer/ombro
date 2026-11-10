import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AccessJwtPayload,
  AuthJwtTokens,
  RefreshJwtPayload,
  RefreshTokenMetadata,
  RefreshTokenMetadataTable,
} from '../../types/jwt.types.js';
import { AuthTokenService } from '../auth-token/auth-token.service.js';
import { HashService } from '@shared/hash/hash.service.js';
import { AuthAdminRepository } from '../../auth-admin.repository.js';
import { TokenExpirationFactory } from '../../factories/token-expiration.factory.js';
import { SignInResponse } from '../../types/common.types.js';
import { AdminAvatarUrlField, AdminData, Identifier } from '@core/auth/types/admin.types.js';
import { AdminDto, LoginRequestDto } from '@core/auth/dto/index.js';
import { PASSWORD_SALT_ROUNDS } from '@core/auth/auth.constants.js';
import { PrivilegesUtils } from '@core/auth/utils/privileges.utils.js';
import { randomUUID, UUID } from 'node:crypto';
import { AuthRefreshToken, Prisma } from '@generated/prisma-client/client.js';

const throwLoginError = (
  errorCode: string = 'INVALID_CREDENTIALS',
  message: string = 'Invalid credentials.',
): never => {
  throw new UnauthorizedException({ errorCode, message });
};

@Injectable()
export class AuthService implements OnModuleInit {
  static readonly ACCESS_TOKEN_EXPIRATION = 1000 * 60 * 15; // in milliseconds
  static readonly REFRESH_TOKEN_EXPIRATION = 1000 * 60 * 60 * 24 * 7; // in milliseconds

  /**
   * Used for comparing password.
   *
   * This enables the application to consistently execute the most complex operations in order to prevent a timing attack.
   */
  dummyHash!: string;

  constructor(
    private adminRepository: AuthAdminRepository,
    private tokenService: AuthTokenService,
    private hashService: HashService,
  ) {}

  async onModuleInit() {
    const dummyPassword = ' '.repeat(32);
    this.dummyHash = await this.hashService.hashBcrypt(dummyPassword, PASSWORD_SALT_ROUNDS);
  }

  async loginWithCredentials(dto: LoginRequestDto): Promise<SignInResponse> {
    const identifierType = AuthService.classifyIdentifier(dto.identifier);

    const admin = await this.adminRepository.findAdminByIdentifier(dto.identifier, identifierType);

    const passwordToCompare: string = admin?.password || this.dummyHash;
    const isPasswordValid: boolean = await this.hashService.compareBcrypt(
      dto.password,
      passwordToCompare,
    );

    if (admin && admin.verification !== 'VERIFIED') {
      throw new ForbiddenException({
        errorCode: 'EMAIL_NOT_VERIFIED',
        message:
          'Your email address has not been verified. Please check your inbox for the verification link.',
      });
    }
    if (!admin || !admin.password || !isPasswordValid || !admin.handleName) throwLoginError();

    const { password: _password, avatarFileId, ...adminWithoutPassword } = admin!;
    const avatarUrl: AdminAvatarUrlField['avatarUrl'] = avatarFileId === null ? avatarFileId : null;

    return this.issueTokens(
      {
        ...adminWithoutPassword,
        handleName: adminWithoutPassword.handleName!,
        avatarUrl,
      },
      true,
    );
  }

  async loginWithRefreshToken(
    adminId: AdminData['id'],
    refreshToken: string,
  ): Promise<SignInResponse> {
    const data = await this.adminRepository.findAdminAndRefreshTokensById(adminId);
    if (!data || data.refreshTokens.length === 0 || !data.handleName) throwLoginError();

    const { refreshTokens, avatarFileId, ...admin } = data!;

    const avatarUrl: AdminAvatarUrlField['avatarUrl'] = avatarFileId === null ? avatarFileId : null;

    const activeTokens: RefreshTokenMetadataTable =
      AuthService.filterInactiveRefreshTokens(refreshTokens);
    const isTokenValid: boolean = activeTokens.some((token) =>
      this.hashService.compareHash(refreshToken, token.refreshTokenHash),
    );
    if (!isTokenValid) throwLoginError();

    return this.issueTokens({ ...admin, handleName: admin.handleName!, avatarUrl }, false);
  }

  async logout(adminId: AdminData['id'], refreshToken: string): Promise<void> {
    const tokens = await this.adminRepository.findRefreshTokensByAdminId(adminId);
    if (!tokens) return;

    const activeTokens: RefreshTokenMetadataTable = AuthService.filterInactiveRefreshTokens(tokens);
    const currentSessionToken: RefreshTokenMetadata | undefined = activeTokens.find((token) =>
      this.hashService.compareHash(refreshToken, token.refreshTokenHash),
    );
    if (!currentSessionToken) return;

    await this.adminRepository.deleteRefreshTokenByHashAndAdminId(
      currentSessionToken.refreshTokenHash,
      adminId,
    );
  }

  private async issueTokens(
    admin: Omit<AdminDto, 'privileges'> & { privileges: AdminData['privileges'] },
    updateLastLogged: boolean,
    maxRetries: number = 3,
  ): Promise<SignInResponse> {
    let accessPayload: AccessJwtPayload, refreshPayload: RefreshJwtPayload;
    let tokens: AuthJwtTokens | null = null;
    const tokenExpirationTimes = TokenExpirationFactory.create();

    for (let attempt = 0; attempt < maxRetries - 1; attempt++) {
      const sessionId = AuthService.generateSessionId();

      accessPayload = {
        id: admin.id,
        sessionId,
        privileges: admin.privileges,
        verification: admin.verification,
        isActivated: admin.isActivated,
      };
      refreshPayload = { id: admin.id, sessionId };

      tokens = await this.tokenService.generateTokens(
        accessPayload,
        refreshPayload,
        tokenExpirationTimes,
      );
      try {
        await this.adminRepository.saveRefreshToken(
          admin.id,
          sessionId,
          this.tokenService.hashRefreshToken(tokens.refreshToken),
          tokenExpirationTimes.refreshExpiresAt,
          updateLastLogged,
        );
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const target = error.meta?.target;

          if (typeof target === 'string' || Array.isArray(target)) {
            const sessionIdKey: keyof AuthRefreshToken = 'sessionId';
            if (target.includes(sessionIdKey)) {
              if (attempt === maxRetries) {
                throw new InternalServerErrorException();
              }
              continue;
            }
          }
        }
        throw error;
      }
    }

    if (!tokens) throw new InternalServerErrorException();

    return {
      adminData: {
        accessToken: tokens.accessToken,
        adminData: {
          ...admin,
          privileges: PrivilegesUtils.bitmaskToArray(admin.privileges),
        },
      },
      refreshTokenData: {
        token: tokens.refreshToken,
        maxAge: tokenExpirationTimes.refreshExpiresInSec,
      },
    };
  }

  private static classifyIdentifier(identifier: string): Identifier {
    return identifier.includes('@') ? 'email' : 'handleName';
  }

  private static filterInactiveRefreshTokens(
    refreshTokens: RefreshTokenMetadataTable,
  ): RefreshTokenMetadataTable {
    const now = new Date();
    return refreshTokens.filter((token) => token.expiresAt > now);
  }

  private static generateSessionId(): UUID {
    return randomUUID();
  }
}
