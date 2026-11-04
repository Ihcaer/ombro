import { AdminProfileDto } from './models/admin-profile.dto.js';
import { AuditLogRecordDto } from '@modules/audit/dto/models/audit-log-record.dto.js';

export class AdminProfileDataResponseDto {
  adminProfile!: AdminProfileDto;
  auditLog!: AuditLogRecordDto[];
}
