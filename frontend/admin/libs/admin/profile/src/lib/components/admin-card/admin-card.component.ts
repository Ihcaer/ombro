import { Component, computed, inject, input, Signal } from '@angular/core';
import { AvatarComponent, CardComponent } from '@ombro/shared/ui/ui-primitives';
import { AdminProfileData } from '../../views/admin-profile-page/admin-profile.types';
import { PRIVILEGES_PRIORITY, VerificationBadgeComponent } from '@ombro/admin/widgets/common';
import { SkeletonModule } from 'primeng/skeleton';
import { TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';
import { pxToRem } from '@ombro/themes';
import { PrivilegeChipComponent } from './privilege-chip/privilege-chip.component';
import { DividerModule } from 'primeng/divider';
import { TranslocoRootScopeService } from '@ombro/shared/utils/translation-utils';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'profile-admin-card',
  imports: [
    CardComponent,
    AvatarComponent,
    VerificationBadgeComponent,
    PrivilegeChipComponent,
    SkeletonModule,
    DividerModule,
    NgTemplateOutlet,
  ],
  providers: [TranslocoRootScopeService],
  templateUrl: './admin-card.component.html',
  styleUrl: './admin-card.component.scss',
})
export class AdminCardComponent {
  private readonly transloco = inject(TranslocoService);
  private readonly translocoRootScope = inject(TranslocoRootScopeService);

  adminData = input.required<AdminProfileData | null>({ alias: 'admin' });

  protected privilegesHeadingTranslation: Signal<string> = toSignal(
    this.transloco.selectTranslate('entities.admin.privileges.heading', {}, 'panel'),
    { initialValue: '' },
  );
  protected emailLabel: Signal<string> = this.translocoRootScope.translate(
    'common.entities.user.email',
  );
  protected lastLoginLabel: Signal<string> = toSignal(
    this.transloco.selectTranslate('entities.admin.lastLogin', {}, 'panel'),
    { initialValue: '' },
  );

  protected privileges = computed(() => {
    const privileges = this.adminData()?.privileges ?? new Set([]);

    return Array.from(privileges).sort((a, b) => {
      const priorityA = PRIVILEGES_PRIORITY[a] ?? 99;
      const priorityB = PRIVILEGES_PRIORITY[b] ?? 99;
      return priorityA - priorityB;
    });
  });

  protected pxToRem = (sizePx: number) => pxToRem(sizePx);
}
