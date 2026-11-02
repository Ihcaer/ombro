import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, filter, map, Observable, of, startWith, switchMap } from 'rxjs';
import { TopbarComponent } from './components/topbar/topbar.component';
import { BreadcrumbComponent } from '@ombro/shared/breadcrumb';
import { AuthStore } from '@ombro/admin-auth';
import { AdminUserStore } from '@ombro/admin-user';
import { AUTH_PATH_SLUG, AUTH_PAGE_PATHS } from '@ombro/admin-panel/app/features/auth/auth-paths';
import { SessionExpiredModalComponent } from './components/dialogs/session-expired-modal/session-expired-modal.component';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { RouteDataHeader } from '@ombro/admin/utils/routing-config';
import { CdkPortalOutlet } from '@angular/cdk/portal';
import { PanelHeaderPortalService } from '@ombro/admin/utils/dom';

const loginPagePath = `/${AUTH_PATH_SLUG}/${AUTH_PAGE_PATHS.LOGIN}` as const;

@Component({
  selector: 'app-panel-layout',
  imports: [
    RouterOutlet,
    SidebarComponent,
    TopbarComponent,
    BreadcrumbComponent,
    SessionExpiredModalComponent,
    CdkPortalOutlet,
  ],
  providers: [provideTranslocoScope('panel'), PanelHeaderPortalService],
  templateUrl: './panel-layout.component.html',
  styleUrl: './panel-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelLayoutComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authStore = inject(AuthStore);
  private readonly adminUserStore = inject(AdminUserStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  protected readonly headerPortal = inject(PanelHeaderPortalService);

  protected isSideMenuCollapsed = signal<boolean>(true);
  protected isDialogOpen = signal<boolean>(false);

  protected headingData = toSignal<{ heading: string; lead?: string } | undefined>(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const titleDataName: string = 'heading';
        let current: ActivatedRoute | null = this.route;
        let header: RouteDataHeader | undefined;

        while (current != null) {
          const value = current.snapshot?.data?.[titleDataName];
          if (value !== undefined) header = value;
          current = current.firstChild ?? null;
        }

        return header;
      }),
      switchMap((header): Observable<{ heading: string; lead?: string } | undefined> => {
        if (!header) return of(undefined);

        const scope = header.translationScope ?? '';

        return combineLatest<{ heading: Observable<string>; lead?: Observable<string> }>({
          heading: this.transloco.selectTranslate(header.heading, {}, { scope }),
          ...(header.lead
            ? { lead: this.transloco.selectTranslate(header.lead, {}, { scope }) }
            : {}),
        });
      }),
    ),
    { initialValue: undefined },
  );

  private isDesktop = toSignal(
    this.breakpointObserver
      .observe([Breakpoints.WebLandscape])
      .pipe(map((result) => result.matches)),
    { initialValue: false },
  );

  private _updateMenuCollapse = effect(() => this.isSideMenuCollapsed.set(!this.isDesktop()));
  private _handleDialogState = effect(() => {
    const internalError = this.authStore.lastInternalError();
    if (internalError === 'SESSION_REFRESH_FAILED') {
      this.isDialogOpen.set(true);
    } else {
      this.isDialogOpen.set(false);
    }
  });
  private _handleDialogAutoClosing = effect((onCleanUp) => {
    if (this.isDialogOpen()) {
      const timerId = setTimeout(() => this.onDialogClose(), 60000);
    }
  });
  private _setLanguage = effect(() => {
    const userLanguage = this.adminUserStore.user()?.preferences.language;
    if (!userLanguage) return;

    this.transloco.setActiveLang(userLanguage);
  });

  protected onDialogClose(): void {
    this.authStore.clearInternalError();
    if (this.isDialogOpen()) this.isDialogOpen.set(false);
    this.router.navigateByUrl(loginPagePath);
  }
}
