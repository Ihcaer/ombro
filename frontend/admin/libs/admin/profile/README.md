# admin-profile

Feature library for admin profiles in the admin panel. It renders the profile of any admin (or the currently logged-in admin) by admin ID, showing their identity card, account settings and recent activity.

The profile is currently presented as a standalone page. The library is structured so that additional profile views can be added later under `src/lib/views/`, reusing the shared building blocks and data type described below.

## Usage

### Page view

The library exports `AdminProfilePageComponent` (`@ombro/admin-profile`). It is lazy-loaded in the admin panel routes:

```ts
{
  path: 'profile/:id',
  loadComponent: () => import('@ombro/admin-profile').then((m) => m.AdminProfilePageComponent),
}
```

The `:id` route parameter selects the admin whose profile is displayed. If it matches the currently authenticated admin (from `AdminUserStore`), the page fetches the caller's own profile data (`getAdminOwnData`); otherwise it fetches the target admin's profile (`getAdminProfileData`), which excludes the avatar URL.

## Structure

```
src/lib/
├── admin-profile.types.ts        # AdminProfileData (profile DTO with privileges as a Set)
├── components/                   # Building blocks shared by all profile views
│   └── admin-card/               # Identity card: avatar, email, last login, privilege chips
│       └── privilege-chip/
└── views/                        # One folder per presentation of the profile
    └── admin-profile-page/       # Standalone page component
        └── components/
            ├── account-settings/ # Handle display, password change dialog
            │   └── components/dialogs/password-change/
            └── activity-log/     # Audit log feed (wraps ActivityLogBaseComponent)
```

New views live in `src/lib/views/` next to the page, consume the same `AdminProfileData` type and shared components, and are exported from `src/index.ts` alongside the existing ones.

## Dependencies

- `@ombro/admin-user` — `AdminUserStore` (current admin state), `AdminPrivileges`
- `@ombro/admin/widgets/common` — activity log base, verification badge, privilege priorities
- `@ombro/shared/data-access/api-client` — generated API client (`TeamAdminProfileService`, profile DTOs)
- `@ombro/shared/ui/ui-primitives`, `@ombro/themes`, `@ombro/shared/utils/translation-utils` — UI primitives, styling helpers, translation services
- PrimeNG — card UI modules (skeleton, divider, button)
- Transloco (`@jsverse/transloco`) — translations, scoped as `panel/profile`

## Internationalization

Translations live in `src/assets/i18n/` (`en.json`, `pl.json`) under the `panel/profile` scope, provided by the page sub-components via `provideTranslocoScope`.

## Running unit tests

Run `nx test admin-profile` to execute the unit tests.
