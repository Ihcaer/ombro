import { surface } from './general/surface';
import { fontSize } from './font/font-size';
import { meter } from './general/meter';
import { misc } from './general/miscellaneous';
import { action } from './general/action';
import { adminVerification } from './general/admin-verification';
import { adminPrivileges } from './general/admin-privileges';

export const customSemantic = {
  surface,
  fontSize,
  meter,
  action,
  adminPrivileges,
  adminVerification,
  misc,
} as const;
