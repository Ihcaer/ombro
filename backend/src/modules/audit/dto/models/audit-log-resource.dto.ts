import { AuditLogResource } from '@modules/audit/types/audit-log.types.js';

export class AuditLogResourceDto implements AuditLogResource {
  id!: string;
  name!: string;
}
