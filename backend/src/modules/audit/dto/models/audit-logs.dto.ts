import { AuditLogExtended } from '@modules/audit/types/audit-log.types.js';
import { AuditLogRecordDto } from './audit-log-record.dto.js';
import { AuditLogResourceRefsDto } from './audit-log-resource-refs.dto.js';

export class AuditLogsDto implements AuditLogExtended {
  logs!: AuditLogRecordDto[];
  resourceRefs?: AuditLogResourceRefsDto;
}
