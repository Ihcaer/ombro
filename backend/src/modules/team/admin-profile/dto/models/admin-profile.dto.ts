import { AdminPrivilegesTranslated, AdminProfileData } from '@core/auth/types/admin.types.js';
import { AuthVerification } from '@generated/prisma-client/enums.js';

export class AdminProfileDto implements AdminProfileData {
  displayName!: string;
  handleName!: string | null;
  avatarUrl!: string | null;
  email!: string;
  privileges!: AdminPrivilegesTranslated[];
  lastLogged!: Date | null;
  verification!: AuthVerification;
  isActivated!: boolean;
}
