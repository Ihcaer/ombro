import { AdminDtoPrivilegesItem } from '@ombro/shared/data-access/api-client';
import { IconName } from '@ombro/shared/ui/ui-icons';

export const PRIVILEGES_ICONS: Record<AdminDtoPrivilegesItem, IconName> = {
  ADMINS_MANAGE: 'user_attributes',
  FILE_MANAGE: 'folder_eye',
  BLOG_MANAGE: 'edit_note',
  SUPER_ADMIN: 'gavel',
  OWNER: 'crown',
};

export const PRIVILEGES_PRIORITY: Record<AdminDtoPrivilegesItem, number> = {
  OWNER: 1,
  SUPER_ADMIN: 2,
  BLOG_MANAGE: 3,
  FILE_MANAGE: 4,
  ADMINS_MANAGE: 5,
};
