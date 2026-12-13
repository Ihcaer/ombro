import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { AdminCardComponent } from '../../components/admin-card/admin-card.component';
import { AdminUserStore } from '@ombro/admin-user';
import {
  AdminDto,
  AdminOwnProfileDataResponseDto,
  AdminProfileDataResponseDto,
  TeamAdminProfileService,
} from '@ombro/shared/data-access/api-client';
import { rxResource } from '@angular/core/rxjs-interop';
import type { AdminProfileData } from '../../admin-profile.types';
import { ActivityLogComponent } from './components/activity-log/activity-log.component';
import { ActivityLogs, AdminsInfo } from '@ombro/admin/widgets/common';
import {
  AccountSettingsAdminData,
  AccountSettingsComponent,
} from './components/account-settings/account-settings.component';

type AdminProfile = AdminOwnProfileDataResponseDto | AdminProfileDataResponseDto;

@Component({
  selector: 'profile-admin-profile',
  imports: [AdminCardComponent, ActivityLogComponent, AccountSettingsComponent],
  templateUrl: './admin-profile-page.component.html',
  styleUrl: './admin-profile-page.component.scss',
})
export class AdminProfilePageComponent {
  private readonly adminStore = inject(AdminUserStore);
  private readonly adminProfileService = inject(TeamAdminProfileService);

  pathAdminId = input.required({ alias: 'id', transform: numberAttribute });

  private adminProfile = rxResource<AdminProfile, { id: AdminDto['id']; isCurrentAdmin: boolean }>({
    params: () => ({ id: this.pathAdminId(), isCurrentAdmin: this.isCurrentAdmin() }),
    stream: ({ params }) => {
      if (params.isCurrentAdmin) {
        return this.adminProfileService.getAdminOwnData();
      } else {
        return this.adminProfileService.getAdminProfileData(params.id);
      }
    },
  });

  protected currentAdminId = computed(() => this.adminStore.user()?.id);

  protected adminData = computed<AdminProfileData | null>(() => {
    const isCurrentAdmin = this.isCurrentAdmin();
    const adminProfileData = this.adminProfile.value()?.adminProfile;

    if (!adminProfileData) return null;

    /* The second condition checks whether it is the expected object type */
    if (isCurrentAdmin || !('avatarUrl' in adminProfileData)) {
      const admin = this.adminStore.user();
      if (!admin) return null;
      return { email: adminProfileData.email, lastLogged: adminProfileData.lastLogged, ...admin };
    } else {
      return { ...adminProfileData, privileges: new Set([...adminProfileData.privileges]) };
    }
  });

  protected activityLogs = computed<ActivityLogs>(
    () => this.adminProfile.value()?.auditLog ?? null,
  );

  protected profileSettingsAdminData = computed<AccountSettingsAdminData>(() => {
    const admin = this.adminData();
    if (!admin) return null;
    return { handle: admin?.handleName };
  });

  private isCurrentAdmin = computed<boolean>(() => {
    const pathAdminId = this.pathAdminId();
    const currentAdminId = this.currentAdminId();

    return pathAdminId === currentAdminId;
  });

  protected adminsInfo = computed<AdminsInfo | undefined>(() => {
    const pathAdminId = this.pathAdminId();
    const currentAdminId = this.currentAdminId();
    if (!currentAdminId) return undefined;

    return { displayedAdminId: String(pathAdminId), currentAdminId: String(currentAdminId) };
  });
}
