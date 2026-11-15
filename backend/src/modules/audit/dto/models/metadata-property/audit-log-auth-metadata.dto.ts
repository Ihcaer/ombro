import { AuthMetadataEvent } from '@modules/audit/dto/models/metadata-property/audit-log-metadata-field.enums.js';

export class AuditLogAuthMetadataDto {
  eventType?: AuthMetadataEvent;
}
