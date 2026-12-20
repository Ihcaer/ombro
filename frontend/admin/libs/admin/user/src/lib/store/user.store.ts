import { patchState, signalStore, withMethods, withProps, withState } from '@ngrx/signals';
import { AdminUser, AdminPrivileges } from '../models/admin-user.model';
import { AdminDtoPrivilegesItem } from '@ombro/shared/data-access/api-client';
import { inject } from '@angular/core';
import { AUTH_CONFIG } from '@ombro/admin-auth';

type UserState = {
  user: AdminUser | null;
};

const initialState: Readonly<UserState> = {
  user: null,
};

const getInitialState = () => structuredClone(initialState);

export const AdminUserStore = signalStore(
  { providedIn: 'root' },
  withState(getInitialState),
  withProps(() => {
    const authConfig = inject(AUTH_CONFIG, { optional: true });
    const byPassAuth = authConfig?.bypassAuth ?? false;

    return { byPassAuth };
  }),
  withMethods((store) => ({
    setUser(user: AdminUser): void {
      patchState(store, { user });
    },
    clearUser(): void {
      patchState(store, getInitialState);
    },
  })),
  withMethods(({ user, byPassAuth }) => ({
    hasUser(): boolean {
      return !!user();
    },
    hasPrivilege(privilege: AdminDtoPrivilegesItem): boolean {
      const userPrivileges = user()?.privileges;
      if (!userPrivileges) return false;
      return userPrivileges.has(privilege);
    },
    hasAppropriatePrivileges(neededPrivileges: Set<AdminDtoPrivilegesItem>): boolean {
      if (byPassAuth) return true;

      const userData = user();
      if (!userData || !userData.privileges || neededPrivileges.size === undefined) return false;
      if (neededPrivileges.size === 0) return true;

      const userPrivileges: AdminPrivileges = userData.privileges;

      if (neededPrivileges.size > userPrivileges.size) return false;
      return [...neededPrivileges].every((privilege) => userPrivileges.has(privilege));
    },
  })),
);

export type AdminUserStoreInstance = InstanceType<typeof AdminUserStore>;
