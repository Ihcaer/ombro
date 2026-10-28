import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AdminUserStore } from '@ombro/admin-user';
import { AppRouteData } from '@ombro/admin/utils/routing-config';
import { AUTH_CONFIG } from '@ombro/admin-auth';

export const privilegesGuard: CanActivateFn = (route, state) => {
  const adminUserStore = inject(AdminUserStore);
  const authConfig = inject(AUTH_CONFIG, { optional: true });

  const currentData = route.data as AppRouteData;

  const requiredPrivileges =
    currentData.privilegesRequired ||
    route.pathFromRoot
      .map((r) => (r.data as AppRouteData).privilegesRequired)
      .find((privilegesSet) => privilegesSet instanceof Set && privilegesSet.size > 0);

  if (adminUserStore.hasAppropriatePrivileges(requiredPrivileges)) {
    return true;
  } else if (authConfig?.bypassAuth) {
    return true;
  } else {
    return false;
  }
};
