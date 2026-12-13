import { AppRoutes } from '@ombro/admin/utils/routing-config';
import { AUTH_PATH_SLUG } from './features/auth/auth-paths';
import { authGuard } from '@ombro/admin-auth';

export const appRoutes: AppRoutes = [
  {
    path: AUTH_PATH_SLUG,
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout.component').then((m) => m.AuthLayoutComponent),
    children: [{ path: '', loadChildren: () => import('./features/auth/auth.routes') }],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/panel-layout/panel-layout.component').then((m) => m.PanelLayoutComponent),
    children: [{ path: '', loadChildren: () => import('./features/panel/panel.routes') }],
  },
];
