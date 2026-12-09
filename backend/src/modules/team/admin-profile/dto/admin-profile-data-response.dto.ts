import { AuditLogsDto } from '@modules/audit/dto/models/audit-logs.dto.js';
import { AdminProfileDto } from './models/admin-profile.dto.js';

export class AdminProfileDataResponseDto {
  adminProfile!: AdminProfileDto;
  auditLog!: AuditLogsDto;
}
