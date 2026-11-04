import { AuditActorType, AuditVisibility } from '@generated/prisma-client/enums.js';
import { JsonValue } from '@generated/prisma-client/internal/prismaNamespace.js';
import { Action, EntityType, Module } from '@modules/audit/audit-log-fields.enums.js';
import { AuditLogRecord } from '@modules/audit/types/audit-log.types.js';

export class AuditLogRecordDto implements AuditLogRecord {
  id!: number;
  actorId!: string | null;
  actorType!: AuditActorType;
  module!: Module;
  action!: Action;
  entityType!: EntityType;
  entityId!: string;
  visibility!: AuditVisibility;
  changes?: Partial<Record<string, { from: JsonValue; to: JsonValue }>> | undefined;
  metadata?: object | undefined;
  createdAt!: Date;
}
