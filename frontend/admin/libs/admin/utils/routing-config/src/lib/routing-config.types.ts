import { Route } from '@angular/router';
import { AdminPrivileges } from '@ombro/admin-user';

export type RouteDataHeader = {
  /**
   * Heading value.
   * This could be translation key.
   */
  heading: string;
  /**
   * Lead of heading.
   * This could be translation key.
   */
  lead?: string;
  /** Translation scope (_transloco_) */
  translationScope?: string;
};

export type AppRouteData = {
  /**
   * Breadcrumb label managed by internal breadcrumb lib
   * @see `@ombro/breadcrumb`, import -> `@ombro/shared/breadcrumb`
   */
  breadcrumbLabel: string;
  /** Privileges needed to interact with route */
  privilegesRequired: AdminPrivileges;
  /** Used for `<h1>` in panel layout */
  heading?: RouteDataHeader;
};

interface AppRoute extends Route {
  data?: AppRouteData;
}

export type AppRoutes = AppRoute[];
