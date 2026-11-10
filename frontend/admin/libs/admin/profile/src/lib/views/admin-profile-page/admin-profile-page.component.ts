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
import { AdminProfileData } from './admin-profile.types';

type AdminProfile = AdminOwnProfileDataResponseDto | AdminProfileDataResponseDto;

@Component({
  selector: 'profile-admin-profile',
  imports: [AdminCardComponent],
  templateUrl: './admin-profile-page.component.html',
  styleUrl: './admin-profile-page.component.scss',
})
export class AdminProfilePageComponent {
  private readonly adminStore = inject(AdminUserStore);
  private readonly adminProfileService = inject(TeamAdminProfileService);

  pathAdminId = input.required({ alias: 'id', transform: numberAttribute });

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

  private isCurrentAdmin = computed<boolean>(() => {
    const pathAdminId = this.pathAdminId();
    const currentAdminId = this.adminStore.user()?.id;

    return pathAdminId === currentAdminId;
  });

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
}
