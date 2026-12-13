import { Component, inject, input, signal, Signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { CardComponent } from '@ombro/shared/ui/ui-primitives';
import { TranslocoRootScopeService } from '@ombro/shared/utils/translation-utils';
import { ButtonDirective } from 'primeng/button';
import { PasswordChangeComponent as PasswordChangeDialogComponent } from './components/dialogs/password-change/password-change.component';
import { AdminProfileData } from '../../../../admin-profile.types';

export type AccountSettingsAdminData = { handle: AdminProfileData['handleName'] } | null;

@Component({
  selector: 'profile-page-account-settings',
  imports: [CardComponent, TranslocoDirective, ButtonDirective, PasswordChangeDialogComponent],
  providers: [provideTranslocoScope({ scope: 'panel/profile', alias: 'profile' })],
  templateUrl: './account-settings.component.html',
  styleUrl: './account-settings.component.scss',
})
export class AccountSettingsComponent {
  private readonly translocoRootScope = inject(TranslocoRootScopeService);

  adminData = input.required<AccountSettingsAdminData>();
  titleId = input<string>();

  protected isPasswordChangeDialogOpen = signal<boolean>(false);

  protected passwordSettingLabel: Signal<string> = this.translocoRootScope.translate(
    'common.entities.user.password',
  );
}
