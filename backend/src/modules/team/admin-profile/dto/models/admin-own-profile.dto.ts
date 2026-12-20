import { AdminProfileData } from '@core/auth/types/admin.types.js';

export class AdminOwnProfileDto implements Pick<AdminProfileData, 'email' | 'lastLogged'> {
  email!: string;
  lastLogged!: Date | null;
}
