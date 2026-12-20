import { Prisma } from '@generated/prisma-client/client.js';
import { AuditLogAuthMetadataDto } from '../dto/models/metadata-property/audit-log-auth-metadata.dto.js';

export type Changes<T extends object> = Partial<
  Record<keyof T, { from: Prisma.JsonValue; to: Prisma.JsonValue }>
>;

export type Metadata = AuditLogAuthMetadataDto;
