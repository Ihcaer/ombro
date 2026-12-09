import { AdminPrivileges } from '@core/auth/enums/admin-privileges.js';
import { AdminDataService } from '@core/auth/services/admin-data/admin-data.service.js';
import { PrivilegesUtils } from '@core/auth/utils/privileges.utils.js';
import { PrismaService } from '@core/database/prisma/prisma.service.js';
import { AuditLog, AuditVisibility, AuthAdmin } from '@generated/prisma-client/client.js';
import { AuditLogWhereInput } from '@generated/prisma-client/models.js';
import { EntityType } from '@modules/audit/audit-log-fields.enums.js';
import {
  AuditLogExtended,
  AuditLogRecord,
  AuditLogResource,
  AuditLogResourceRefs,
  AuditLogTypedFields,
} from '@modules/audit/types/audit-log.types.js';
import { Injectable, Logger } from '@nestjs/common';

type GetLogRecordsOptions = { recordsNumber?: number; lastRecordId?: AuditLog['id'] };
type ReferenceToRecord = {
  entityType: AuditLogTypedFields['entityType'];
  id: AuditLogRecord['entityId'];
};

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly adminDataService: AdminDataService,
  ) {}

  async getLogs(
    targetId: AuthAdmin['id'],
    requester: { id: AuthAdmin['id']; privileges: AuthAdmin['privileges'] },
    { recordsNumber = 10, lastRecordId }: GetLogRecordsOptions = {},
  ): Promise<AuditLogExtended> {
    const isSelf = targetId === requester.id;

    const where: AuditLogWhereInput = isSelf
      ? {
          OR: [
            {
              actorType: 'ADMIN',
              actorId: String(requester.id),
            },
            {
              entityType: EntityType.ADMIN,
              entityId: String(targetId),
              visibility: { in: this.getAllowedVisibilities(requester.id, isSelf) },
            },
          ],
        }
      : {
          visibility: { in: this.getAllowedVisibilities(requester.privileges, isSelf) },
          OR: [
            { entityType: EntityType.ADMIN, entityId: String(targetId) },
            { actorType: 'ADMIN', actorId: String(targetId) },
          ],
        };

    const logs = (await this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: recordsNumber,
      ...(lastRecordId ? { skip: 1, cursor: { id: lastRecordId } } : {}),
    })) as AuditLogRecord[];

    const logResources: ReferenceToRecord[] = logs.map(({ entityType, entityId }) => ({
      entityType,
      id: entityId,
    }));
    const logResourceRefs = await this.getResourceRefs(logResources);

    return { logs, resourceRefs: logResourceRefs ?? undefined };
  }

  private getAllowedVisibilities(
    privileges: AuthAdmin['privileges'],
    isSelf: boolean,
  ): AuditVisibility[] {
    const allowed: AuditVisibility[] = [AuditVisibility.PUBLIC];

    if (isSelf) allowed.push(AuditVisibility.ACTOR_AND_TARGET);

    if (PrivilegesUtils.hasAll(privileges, [AdminPrivileges.SUPER_ADMIN])) {
      allowed.push(AuditVisibility.SUPER_ADMIN, AuditVisibility.MANAGER);
    } else if (PrivilegesUtils.hasAll(privileges, [AdminPrivileges.ADMINS_MANAGE])) {
      allowed.push(AuditVisibility.MANAGER);
    }

    return allowed;
  }

  private async getResourceRefs(
    references: ReferenceToRecord[],
  ): Promise<AuditLogResourceRefs | null> {
    const resourcesMap = new Map<ReferenceToRecord['entityType'], AuditLogResource[]>();

    const uniqueReferences = new Set<ReferenceToRecord>(this.deduplicateResources(references));
    const entityTypes = new Set(Array.from(uniqueReferences, ({ entityType }) => entityType));

    const promises = [...entityTypes].map(async (type) => {
      const ids: AuditLogResource['id'][] = [...uniqueReferences]
        .filter(({ entityType }) => entityType === type)
        .map(({ id }) => id);

      try {
        const records: AuditLogResource[] = await this.getResource(type, ids);
        if (records.length > 0) resourcesMap.set(type, records);
      } catch (err) {
        this.logger.error('Failed to get resource reference to audit log', {
          item: { entityType: type },
        });

        throw err;
      }
    });

    await Promise.allSettled(promises);
    return resourcesMap.size > 0 ? Object.fromEntries(resourcesMap) : null;
  }

  private async getResource(
    entityType: ReferenceToRecord['entityType'],
    ids: ReferenceToRecord['id'][],
  ): Promise<AuditLogResource[]> {
    switch (entityType) {
      case EntityType.ADMIN: {
        const adminsId: AuthAdmin['id'][] = ids.map((id) => Number(id));
        const records = await this.adminDataService.getAdminDisplayName(adminsId);
        return records.map((record) => ({ id: String(record.id), name: record.displayName }));
      }
    }
  }

  private deduplicateResources(resources: readonly ReferenceToRecord[]): ReferenceToRecord[] {
    const seen = new Set<string>();

    return resources.filter((item) => {
      const key = JSON.stringify([item.entityType, item.id]);
      if (seen.has(key)) {
        return false;
      } else {
        seen.add(key);
        return true;
      }
    });
  }
}
