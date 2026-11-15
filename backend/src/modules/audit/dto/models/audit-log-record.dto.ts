import { AuditActorType, AuditVisibility } from '@generated/prisma-client/enums.js';
import { JsonValue } from '@generated/prisma-client/internal/prismaNamespace.js';
import { Action, EntityType, Module } from '@modules/audit/audit-log-fields.enums.js';
import { Metadata } from '@modules/audit/types/audit-log-fields.types.js';
import { AuditLogRecord } from '@modules/audit/types/audit-log.types.js';
import { ApiExtraModels, ApiPropertyOptional, getSchemaPath } from '@nestjs/swagger';
import { AuditLogAuthMetadataDto } from './metadata-property/audit-log-auth-metadata.dto.js';

@ApiExtraModels(AuditLogAuthMetadataDto)
export class AuditLogRecordDto implements AuditLogRecord {
  id!: number;
  actorId!: string | null;
  actorType!: AuditActorType;
  module!: Module;
  action!: Action;
  entityType!: EntityType;
  entityId!: string;
  visibility!: AuditVisibility;
  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: {
      type: 'object',
      properties: {
        from: { type: 'string', nullable: true },
        to: { type: 'string', nullable: true },
      },
    },
  })
  changes?: Partial<Record<string, { from: JsonValue; to: JsonValue }>> | undefined;
  @ApiPropertyOptional({
    oneOf: [{ $ref: getSchemaPath(AuditLogAuthMetadataDto) }],
  })
  metadata?: Metadata | undefined;
  createdAt!: Date;
}
