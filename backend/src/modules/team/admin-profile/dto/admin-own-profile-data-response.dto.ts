import { AuditLogsDto } from '@modules/audit/dto/models/audit-logs.dto.js';
import { AdminOwnProfileDto } from './models/admin-own-profile.dto.js';

export class AdminOwnProfileDataResponseDto {
  adminProfile!: AdminOwnProfileDto;
  auditLog!: AuditLogsDto;
}
