import { Component, inject, input, Signal } from '@angular/core';
import { TimelineModule } from 'primeng/timeline';
import {
  AuditLogAuthMetadataDto,
  AuditLogRecordDto,
  AuditLogResourceDto,
  AuditLogsDto,
} from '@ombro/shared/data-access/api-client';
import { DateFormatterService } from '@ombro/shared/utils/translation-utils';
import { translateObjectSignal } from '@jsverse/transloco';
import { SkeletonModule } from 'primeng/skeleton';
import { pxToRem } from '@ombro/themes';
import { NgTemplateOutlet } from '@angular/common';
import { UserAvatarBadgeComponent } from '@ombro/shared/ui/ui-primitives';
import { RouterLink } from '@angular/router';
import { ROUTES } from '@ombro/admin/utils/routing-config';

export type ActivityLogs = AuditLogsDto | null;

export type AdminsInfo = {
  displayedAdminId?: NonNullable<AuditLogRecordDto['actorId']>;
  currentAdminId?: NonNullable<AuditLogRecordDto['actorId']>;
};

type AuditLogBranchTranslations = {
  ADMIN: {
    actions: Partial<Record<Exclude<AuditLogRecordDto['action'], 'CREATE'>, string>> & {
      CREATE: { actor: string; entity: string };
    };
    events: Record<NonNullable<AuditLogAuthMetadataDto['eventType']>, string>;
  };
};
type AuditLogTranslations = {
  labels: { you: string; profileOwner: string };
  messages: AuditLogBranchTranslations;
};

@Component({
  selector: 'profile-activity-log-base',
  imports: [TimelineModule, SkeletonModule, NgTemplateOutlet, UserAvatarBadgeComponent, RouterLink],
  templateUrl: './activity-log-base.component.html',
  styleUrl: './activity-log-base.component.scss',
})
export class ActivityLogBaseComponent {
  protected readonly dateFormatterService = inject(DateFormatterService);

  logs = input.required<ActivityLogs>();
  adminsInfo = input<AdminsInfo>();

  protected readonly logTranslations = translateObjectSignal(
    'auditLog',
    {},
    { scope: 'panel' },
  ) as Signal<Partial<AuditLogTranslations>>;

  protected readonly pxToRem = (sizePx: number) => pxToRem(sizePx);

  protected getMarkerColor(actionType: AuditLogRecordDto['action']): string {
    switch (actionType) {
      case 'CREATE':
        return 'var(--p-custom-semantic-action-create-default)';
      case 'UPDATE':
        return 'var(--p-custom-semantic-action-update-default)';
      case 'DELETE':
        return 'var(--p-custom-semantic-action-delete-default)';
      case 'OTHER':
        return 'var(--p-custom-semantic-action-other-default)';
      default:
        return 'var(--p-custom-semantic-action-other-default)';
    }
  }

  protected getLogMessage(log: AuditLogRecordDto): { message: string; showEntity: boolean } | null {
    const translations = this.logTranslations().messages;
    if (!translations) return null;

    const branch = log.entityType;
    const eventType = log.metadata?.eventType;
    const action = log.action;

    const branchTranslations = translations[branch];
    const translation = eventType
      ? branchTranslations?.events[eventType]
      : (branchTranslations?.actions[action] ?? null);

    if (typeof translation === 'string') {
      return { message: translation, showEntity: false };
    } else if (translation && branch === 'ADMIN' && action === 'CREATE') {
      const context = this.adminsInfo();
      if (this.isDisplayedAdminIsActor(log, context?.displayedAdminId)) {
        return { message: translation.actor, showEntity: true };
      } else {
        return { message: translation.entity, showEntity: false };
      }
    } else {
      return null;
    }
  }

  protected isDisplayedAdminIsActor(
    log: AuditLogRecordDto,
    displayedAdminId: AdminsInfo['displayedAdminId'],
  ): boolean {
    if (log.actorType !== 'ADMIN') {
      return false;
    } else {
      const logAdminId = log.actorId;
      return logAdminId === displayedAdminId;
    }
  }

  protected getResourceName(
    entityType: AuditLogRecordDto['entityType'],
    id: AuditLogResourceDto['id'],
  ): AuditLogResourceDto['name'] | null {
    const logs = this.logs();
    if (!logs) return null;
    const resources = logs.resourceRefs?.[entityType];
    return resources?.find((resource) => resource.id === id)?.name ?? null;
  }

  protected getResourceLink(
    resourceType: AuditLogRecordDto['entityType'],
    identifier: string,
  ): string {
    switch (resourceType) {
      case 'ADMIN':
        return ROUTES.ADMIN_PROFILE(identifier);
    }
  }
}
