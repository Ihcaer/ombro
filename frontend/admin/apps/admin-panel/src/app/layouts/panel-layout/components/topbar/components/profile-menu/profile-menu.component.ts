import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconName, IconComponent } from '@ombro/shared/ui/ui-icons';
import { RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { translateSignal, TranslocoDirective } from '@jsverse/transloco';
import { fillRouteParam } from '@ombro/admin/utils/routing-config';
import { PANEL_PATHS } from '@ombro/admin-panel/app/features/panel/panel-paths';

type ProfileMenuNavigationItem = {
  name: string;
  icon: IconName;
  path?: string;
  action?: () => void;
};

@Component({
  selector: 'app-profile-menu',
  imports: [RouterLink, IconComponent, NgTemplateOutlet, TranslocoDirective],
  templateUrl: './profile-menu.component.html',
  styleUrl: './profile-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileMenuComponent {
  displayName = input.required<string | null>();
  handleName = input.required<string | null>();
  adminId = input.required<number | null>();
  logoutButtonClicked = output<void>();

  protected ariaLabel = translateSignal('misc.profile.menu');

  protected navItems = computed<ProfileMenuNavigationItem[]>(() => {
    const adminId = this.adminId();

    return [
      {
        name: 'panel.pages.profile',
        icon: 'account_circle',
        path:
          adminId !== null
            ? '/' + fillRouteParam(PANEL_PATHS.ADMIN_PROFILE, { id: adminId })
            : undefined,
      },
      {
        name: 'panel.actions.signOut',
        icon: 'logout',
        action: () => this.handleLogoutButtonClick(),
      },
    ];
  });

  private handleLogoutButtonClick(): void {
    this.logoutButtonClicked.emit();
  }
}
