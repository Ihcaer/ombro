import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';
import { AUTH_PAGE_PATHS, AUTH_PATH_SLUG } from '@ombro/admin-panel/app/features/auth/auth-paths';
import { AUTH_CONFIG } from '../../tokens/auth.token';

export const authGuard: CanActivateFn = (route, state) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  const authConfig = inject(AUTH_CONFIG, { optional: true });

  if (store.accessToken().token && !store.isAccessTokenExpired()) {
    return true;
  } else if (authConfig?.bypassAuth) {
    return true;
  } else {
    return router.parseUrl(`/${AUTH_PATH_SLUG}/${AUTH_PAGE_PATHS.LOGIN}`);
  }
};
