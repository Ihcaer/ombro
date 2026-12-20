import type {
  AdminOwnProfileDataResponseDto,
  AdminProfileDataResponseDto,
  AuditLogsDto,
} from '@ombro/shared/data-access/api-client';
import type { MockResponse } from '../mock-registry';
import { demoAdminId, demoOtherAdminId } from '../demo.constants';

const daysAgo = (days: number): Date => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const auditLog: AuditLogsDto = {
  logs: [
    {
      id: 1,
      actorId: String(demoAdminId),
      actorType: 'ADMIN',
      module: 'TEAM',
      action: 'CREATE',
      entityType: 'ADMIN',
      entityId: String(demoOtherAdminId),
      visibility: 'PUBLIC',
      createdAt: daysAgo(1),
    },
    {
      id: 2,
      actorId: String(demoOtherAdminId),
      actorType: 'ADMIN',
      module: 'AUTH',
      action: 'OTHER',
      entityType: 'ADMIN',
      entityId: String(demoAdminId),
      visibility: 'PUBLIC',
      createdAt: daysAgo(2),
      metadata: { eventType: 'ADMIN_ACCOUNT_CONFIRMED' },
    },
    {
      id: 3,
      actorId: String(demoAdminId),
      actorType: 'ADMIN',
      module: 'AUTH',
      action: 'OTHER',
      entityType: 'ADMIN',
      entityId: String(demoOtherAdminId),
      visibility: 'PUBLIC',
      createdAt: daysAgo(3),
      metadata: { eventType: 'PASSWORD_CHANGED' },
    },
  ],
  resourceRefs: {
    ADMIN: [
      { id: String(demoAdminId), name: 'Demo User' },
      { id: String(demoOtherAdminId), name: 'Jane Doe' },
    ],
  },
};

const ownProfileBody: AdminOwnProfileDataResponseDto = {
  adminProfile: {
    email: 'demo-admin@example.com',
    lastLogged: daysAgo(0.5),
  },
  auditLog,
};

const otherProfileBody: AdminProfileDataResponseDto = {
  adminProfile: {
    displayName: 'Jane Doe',
    handleName: 'jane.demo',
    avatarUrl: null,
    email: 'jane.demo@example.com',
    privileges: ['ADMINS_MANAGE', 'BLOG_MANAGE'],
    lastLogged: daysAgo(2),
    verification: 'VERIFIED',
    isActivated: true,
  },
  auditLog,
};

export const mockAdminOwnProfileResponse: MockResponse = {
  status: 200,
  body: ownProfileBody,
} as const;
export const mockAdminProfileResponse: MockResponse = {
  status: 200,
  body: otherProfileBody,
} as const;
export const mockChangePasswordResponse: MockResponse = { status: 204, body: undefined } as const;
