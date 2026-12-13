import { Component, computed, inject, input, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { AdminDtoPrivilegesItem } from '@ombro/admin-auth';
import { PRIVILEGES_ICONS } from '@ombro/admin/widgets/common';
import { IconName, IconComponent } from '@ombro/shared/ui/ui-icons';
import { ChipModule } from 'primeng/chip';

type PrivilegesTranslation = Record<AdminDtoPrivilegesItem, string>;
type PrivilegeStyles = { bg: string; borderColor: string; color: string };
type PrivilegeView = {
  icon: IconName;
  label: string;
  styles: PrivilegeStyles;
};

@Component({
  selector: 'profile-admin-card-privilege-chip',
  imports: [ChipModule, IconComponent],
  templateUrl: './privilege-chip.component.html',
})
export class PrivilegeChipComponent {
  private readonly transloco = inject(TranslocoService);

  privilege = input.required<AdminDtoPrivilegesItem>();

  protected privilegesTranslations: Signal<PrivilegesTranslation | null> = toSignal(
    this.transloco.selectTranslateObject('entities.admin.privileges.keys', {}, 'panel'),
    { initialValue: null },
  );

  protected privilegeData = computed<PrivilegeView | null>(() => {
    const privilege = this.privilege();
    const translations = this.privilegesTranslations();
    if (!translations) return null;

    let styles: PrivilegeView['styles'];

    switch (privilege) {
      case 'SUPER_ADMIN':
        styles = {
          bg: 'var(--p-custom-semantic-admin-privileges-super-admin-bg)',
          borderColor: 'var(--p-custom-semantic-admin-privileges-super-admin-border-color)',
          color: 'var(--p-custom-semantic-admin-privileges-super-admin-color)',
        };
        break;
      case 'OWNER':
        styles = {
          bg: 'var(--p-custom-semantic-admin-privileges-owner-bg)',
          borderColor: 'var(--p-custom-semantic-admin-privileges-owner-border-color)',
          color: 'var(--p-custom-semantic-admin-privileges-owner-color)',
        };
        break;
      default:
        styles = {
          bg: 'var(--p-custom-semantic-admin-privileges-default-bg)',
          borderColor: 'var(--p-custom-semantic-admin-privileges-default-border-color)',
          color: 'var(--p-custom-semantic-admin-privileges-default-color)',
        };
    }

    return { icon: PRIVILEGES_ICONS[privilege], label: translations[privilege], styles };
  });
}
