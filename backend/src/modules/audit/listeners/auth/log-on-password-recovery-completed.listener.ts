import { PasswordRecoveryCompletedEvent } from '@core/auth/events/password-recovery-completed.event.js';
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AuditBaseListener } from '../base-listener.js';
import { CreateLogDto } from '@modules/audit/dto/create-log.dto.js';
import { LogJobsAuthModule } from '@modules/audit/audit-queue.constants.js';
import { Action, EntityType, Module } from '@modules/audit/audit-log-fields.enums.js';
import { Changes } from '@modules/audit/types/audit-log-fields.types.js';
import { AuthAdmin } from '@generated/prisma-client/client.js';
import { buildChanges } from '@modules/audit/helpers/build-diff.js';
import { AuthMetadataEvent } from '@modules/audit/dto/models/metadata-property/audit-log-metadata-field.enums.js';

@Injectable()
export class LogOnPasswordRecoveryCompletedListener extends AuditBaseListener<PasswordRecoveryCompletedEvent> {
  @OnEvent(PasswordRecoveryCompletedEvent.EVENT_NAME)
  protected handle(event: PasswordRecoveryCompletedEvent): void {
    const adminId = event.payload.adminId.toString();
    const changes: Changes<AuthAdmin> = buildChanges({
      // Non-sensitive dummy values to indicate field presence
      before: { password: 'DUMMY_PASSWORD_1' },
      after: { password: 'DUMMY_PASSWORD_2' },
      sensitiveFields: ['password'],
    });

    const log: CreateLogDto = {
      actorId: adminId,
      actorType: 'ADMIN',
      entityType: EntityType.ADMIN,
      entityId: adminId,
      visibility: 'PRIVATE',
      module: Module.AUTH,
      action: Action.UPDATE,
      changes,
      metadata: { eventType: AuthMetadataEvent.PASSWORD_RESET },
    };
    this.auditService.log({ name: LogJobsAuthModule.PASSWORD_RECOVERY_COMPLETED, log });
  }
}
