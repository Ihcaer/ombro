import { AuthRefreshToken, Prisma } from '@generated/prisma-client/client.js';
import { Injectable } from '@nestjs/common';
import { AdminData, AdminWithPassword, Identifier } from './types/admin.types.js';
import { PrismaService } from '@core/database/prisma/prisma.service.js';
import { RefreshTokenMetadata, RefreshTokenMetadataTable } from './types/jwt.types.js';
import { AuthAdminUpdateInput } from '@generated/prisma-client/models.js';

type AdminDataWithRefreshTokens = AdminData & { refreshTokens: RefreshTokenMetadataTable };

@Injectable()
export class AuthAdminRepository {
  constructor(private prisma: PrismaService) {}

  async findAdminByIdentifier(
    identifier: string,
    identifierType: Identifier,
  ): Promise<AdminWithPassword | null> {
    const whereClause = {
      [identifierType]: identifier,
    } as unknown as Prisma.AuthAdminWhereUniqueInput;

    const result = (await this.prisma.authAdmin.findUnique({
      where: whereClause,
      select: {
        id: true,
        displayName: true,
        handleName: true,
        password: true,
        avatarFileId: true,
        privileges: true,
        verification: true,
        isActivated: true,
        preferences: true,
      },
    })) as AdminWithPassword | null;

    if (!result) {
      return null;
    } else {
      return result;
    }
  }

  async findAdminAndRefreshTokensById(
    id: AdminData['id'],
  ): Promise<AdminDataWithRefreshTokens | null> {
    const result = (await this.prisma.authAdmin.findUnique({
      where: { id },
      select: {
        id: true,
        displayName: true,
        handleName: true,
        avatarFileId: true,
        privileges: true,
        verification: true,
        isActivated: true,
        refreshTokens: {
          select: {
            refreshTokenHash: true,
            expiresAt: true,
          },
        },
      },
    })) as AdminDataWithRefreshTokens;

    if (!result || !result.refreshTokens) return null;

    return result;
  }

  async findRefreshTokensByAdminId(
    adminId: AdminData['id'],
  ): Promise<RefreshTokenMetadataTable | null> {
    const result = await this.prisma.authRefreshToken.findMany({
      where: { adminId },
      select: { refreshTokenHash: true, expiresAt: true },
    });
    if (result.length === 0) return null;

    return result;
  }

  async deleteRefreshTokenByHashAndAdminId(
    refreshTokenHash: RefreshTokenMetadata['refreshTokenHash'],
    adminId: AdminData['id'],
  ): Promise<void> {
    await this.prisma.authRefreshToken.delete({
      where: { refreshTokenHash, adminId },
      select: { id: true },
    });
  }

  async saveRefreshToken(
    adminId: AdminData['id'],
    sessionId: AuthRefreshToken['sessionId'],
    hash: string,
    expiresAt: Date,
    updateLastLogged: boolean,
  ): Promise<void> {
    const lastLogged: AuthAdminUpdateInput = updateLastLogged ? { lastLogged: new Date() } : {};

    await this.prisma.authAdmin.update({
      where: { id: adminId },
      data: {
        refreshTokens: {
          create: { sessionId, refreshTokenHash: hash, expiresAt },
        },
        ...lastLogged,
      },
    });
  }

  async deleteOneTimeTokenById(id: number): Promise<void> {
    await this.prisma.authOneTimeToken.delete({ where: { id }, select: { id: true } });
  }

  async deleteExpiredOneTimeTokens(): Promise<number> {
    const now = new Date();
    const result = await this.prisma.authOneTimeToken.deleteMany({
      where: { expiresAt: { lt: now } },
    });

    return result.count;
  }

  async deleteExpiredRefreshTokens(): Promise<number> {
    const now = new Date();
    const result = await this.prisma.authRefreshToken.deleteMany({
      where: { expiresAt: { lt: now } },
    });

    return result.count;
  }
}
