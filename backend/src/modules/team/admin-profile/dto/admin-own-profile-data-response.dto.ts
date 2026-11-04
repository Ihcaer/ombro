import { AdminOwnProfileDto } from './models/admin-own-profile.dto.js';
import { AuditLogRecordDto } from '@modules/audit/dto/models/audit-log-record.dto.js';

export class AdminOwnProfileDataResponseDto {
  adminProfile!: AdminOwnProfileDto;
  auditLog!: AuditLogRecordDto[];
}
