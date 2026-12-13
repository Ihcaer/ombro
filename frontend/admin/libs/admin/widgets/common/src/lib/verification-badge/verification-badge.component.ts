import { Component, computed, inject, input, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AdminDtoVerification } from '@ombro/shared/data-access/api-client';
import { IconComponent, IconName } from '@ombro/shared/ui/ui-icons';
import { TranslocoService } from '@jsverse/transloco';
import { TooltipModule } from 'primeng/tooltip';

type VerificationTranslation = Record<AdminDtoVerification, string>;

@Component({
  selector: 'ombro-awc-verification-badge',
  imports: [IconComponent, TooltipModule],
  templateUrl: './verification-badge.component.html',
})
export class VerificationBadgeComponent {
  private readonly transloco = inject(TranslocoService);

  verification = input.required<AdminDtoVerification>();
  size = input<number>(20);
  solid = input<boolean>(false);

  protected verificationKeysTranslation: Signal<VerificationTranslation | null> = toSignal(
    this.transloco.selectTranslateObject('entities.admin.verification.keys', {}, 'panel'),
    { initialValue: null },
  );

  protected icon = computed<{ name: IconName; color: string }>(() => {
    const verification = this.verification();

    switch (verification) {
      case 'VERIFIED':
        return {
          name: 'verified_user',
          color: 'var(--p-custom-semantic-admin-verification-verified)',
        };
      case 'WAITING':
        return {
          name: 'shield_question',
          color: 'var(--p-custom-semantic-admin-verification-waiting)',
        };
      case 'NON_VERIFIED':
        return { name: 'gpp_bad', color: 'var(--p-custom-semantic-admin-verification-unverified)' };
    }
  });

  protected verificationTooltip = computed<string>(() => {
    const adminVerification = this.verification();
    const translations = this.verificationKeysTranslation();
    if (!adminVerification || !translations) return 'Status';

    return translations[adminVerification];
  });
}
