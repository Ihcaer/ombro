import { AdminPrivileges } from '@ombro/admin-user';
import { AdminProfileDto } from '@ombro/shared/data-access/api-client';

export type AdminProfileData = Omit<AdminProfileDto, 'privileges'> & {
  privileges: AdminPrivileges;
};
