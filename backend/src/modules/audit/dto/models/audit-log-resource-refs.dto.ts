import { AuditLogResourceRefs } from '@modules/audit/types/audit-log.types.js';
import { AuditLogResourceDto } from './audit-log-resource.dto.js';

export class AuditLogResourceRefsDto implements AuditLogResourceRefs {
  ADMIN?: AuditLogResourceDto[];
}
