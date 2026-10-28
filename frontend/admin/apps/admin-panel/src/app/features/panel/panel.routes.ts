import { provideTranslocoScope } from '@jsverse/transloco';
import { AppRoutes } from '@ombro/admin/utils/routing-config';
import { PANEL_PATHS } from './panel-paths';
import { privilegesGuard } from '@ombro/admin-user';

const dashboardPath = PANEL_PATHS.DASHBOARD;

const panelRoutes: AppRoutes = [
  { path: '', redirectTo: dashboardPath, pathMatch: 'full' },
  {
    path: dashboardPath,
    canActivate: [privilegesGuard],
    providers: [provideTranslocoScope('panelDashboard')],
    loadComponent: () =>
      import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
    data: {
      breadcrumbLabel: 'panel.pages.dashboard',
      privilegesRequired: new Set([]),
    },
  },
  {
    path: 'profile/:id',
    providers: [provideTranslocoScope('panelProfile')],
    loadComponent: () => import('@ombro/admin-profile').then((m) => m.AdminProfileComponent),
    data: {
      breadcrumbLabel: 'panel.pages.profile',
      privilegesRequired: new Set([]),
      heading: {
        heading: 'header.heading',
        lead: 'header.lead',
        translationScope: 'panel/profile',
      },
    },
  },
];

export default panelRoutes;
