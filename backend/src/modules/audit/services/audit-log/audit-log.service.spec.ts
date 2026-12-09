import { Test, TestingModule } from '@nestjs/testing';
import { AuditLogService } from './audit-log.service.js';
import { AuditLog, AuditVisibility, AuthAdmin, Prisma } from '@generated/prisma-client/client.js';
import { EntityType } from '@modules/audit/audit-log-fields.enums.js';
import { PrismaService } from '@core/database/prisma/prisma.service.js';
import { AdminPrivileges } from '@core/auth/enums/admin-privileges.js';
import { AdminDataService } from '@core/auth/services/admin-data/admin-data.service.js';

type AuditLogFindManyArgs = Prisma.AuditLogFindManyArgs;

const actorId: AuthAdmin['id'] = 1;
const otherTargetId: AuthAdmin['id'] = 2;
const requester = {
  make: (id: AuthAdmin['id'], privileges: AuthAdmin['privileges'] = 0) => ({
    id,
    privileges,
  }),
};

const lastCallWhere = (): Prisma.AuditLogWhereInput => {
  const call = prismaMock.auditLog.findMany.mock.calls.at(-1);
  if (!call) throw new Error('findMany was not called');
  if (!call[0]?.where) throw new Error('findMany was called without where');
  return call[0].where;
};

type FindManyMock = (args: AuditLogFindManyArgs) => Promise<AuditLog[]>;

const prismaMock = {
  auditLog: {
    findMany: vi.fn<FindManyMock>(),
  },
};

describe('AuditLogService', () => {
  let service: AuditLogService;

  const callGetLogs = (
    target: number,
    who: { id: AuthAdmin['id']; privileges: AuthAdmin['privileges'] },
    options?: { recordsNumber?: number; lastRecordId?: AuditLog['id'] },
  ) => service.getLogs(target, who, options);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: AdminDataService, useValue: { getAdminsDisplayName: vi.fn() } },
      ],
    }).compile();

    service = module.get<AuditLogService>(AuditLogService);

    vi.resetAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('where filtering', () => {
    it('for own logs (isSelf), it filters by actor OR entity with allowed visibilities', async () => {
      prismaMock.auditLog.findMany.mockResolvedValue([]);

      await callGetLogs(actorId, requester.make(actorId, AdminPrivileges.ADMINS_MANAGE));

      expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              { actorType: 'ADMIN', actorId: String(actorId) },
              {
                entityType: EntityType.ADMIN,
                entityId: String(actorId),
                visibility: {
                  in: [
                    AuditVisibility.PUBLIC,
                    AuditVisibility.ACTOR_AND_TARGET,
                    AuditVisibility.MANAGER,
                  ],
                },
              },
            ],
          },
        }),
      );
    });

    it('for others logs, it requires visibility in allowed list AND (entity OR actor matches target)', async () => {
      prismaMock.auditLog.findMany.mockResolvedValue([]);

      await callGetLogs(otherTargetId, requester.make(actorId));

      const where = lastCallWhere();
      expect(where.visibility).toEqual({ in: [AuditVisibility.PUBLIC] });
      expect(where.OR).toEqual([
        { entityType: EntityType.ADMIN, entityId: String(otherTargetId) },
        { actorType: 'ADMIN', actorId: String(otherTargetId) },
      ]);
    });

    it('for others logs with ADMINS_MANAGE privilege, includes MANAGER visibility', async () => {
      prismaMock.auditLog.findMany.mockResolvedValue([]);

      await callGetLogs(otherTargetId, requester.make(actorId, AdminPrivileges.ADMINS_MANAGE));

      const where = lastCallWhere();
      expect(where.visibility).toEqual({ in: [AuditVisibility.PUBLIC, AuditVisibility.MANAGER] });
      expect(where.OR).toEqual([
        { entityType: EntityType.ADMIN, entityId: String(otherTargetId) },
        { actorType: 'ADMIN', actorId: String(otherTargetId) },
      ]);
    });

    it('for others logs with SUPER_ADMIN privilege, includes all visibilities', async () => {
      prismaMock.auditLog.findMany.mockResolvedValue([]);

      await callGetLogs(otherTargetId, requester.make(actorId, AdminPrivileges.SUPER_ADMIN));

      const where = lastCallWhere();
      expect(where.visibility).toEqual({
        in: [AuditVisibility.PUBLIC, AuditVisibility.SUPER_ADMIN, AuditVisibility.MANAGER],
      });
      expect(where.OR).toEqual([
        { entityType: EntityType.ADMIN, entityId: String(otherTargetId) },
        { actorType: 'ADMIN', actorId: String(otherTargetId) },
      ]);
    });
  });
});
