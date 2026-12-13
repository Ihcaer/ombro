# ui-primitives

A shared library containing low-level, atomic, and purely presentational UI components (primitives) used across the **Ombro** ecosystem. Components in this library are highly reusable, framework-standard compliant, and completely decoupled from any business logic.

## Components included

### Avatar

Used to display user profile pictures or initials with built-in fallback mechanisms.

#### Basic usage

```ts
import { AvatarComponent } from '@ombro/shared/ui-primitives';

@Component({
  imports: [AvatarComponent],
  // other component properties
})
```

```html
<ombro-primitive-avatar imageUrl="your-link" name="name value" size="1.5rem" />
```

- `size` can take value with and without unit. When value doesn't have unit, component will use _px_. It should be **string** always.

---

### Dialog

Component used to display critical information, overlays or user actions without leaving the current context.

#### Basic usage

```ts
import { DialogComponent } from '@ombro/shared/ui-primitives';

@Component({
  imports: [DialogComponent],
  // other component properties
})
export class SampleClass {
  isVisible = model.required<boolean>();
}
```

```html
<ombro-primitive-dialog [(isVisible)]="isVisible"></ombro-primitive-dialog>
```

**Possible inputs:**

Most of the inputs are built-in properties of the _PrimeNG_ dialog component.
To see documentation of them, go to [PrimeNG Dialog Api page](https://primeng.dev/dialog#api).

Component own inputs:

| Input        | Type                                                        | Default | Description                                                |
| :----------- | :---------------------------------------------------------- | :------ | :--------------------------------------------------------- |
| `headerIcon` | `IconName \| null` (see [Icon names](../ui-icons/ICONS.md)) | `null`  | Sets icon in the header.                                   |
| `severity`   | `ButtonSeverity \| null`                                    | `null`  | Sets color of the icon to match with the possible buttons. |

---

### Card

A versatile layout component designed to display concise content and visual information within structured grid systems.

#### Usage

Import card to component:

```ts
import { CardComponent } from '@ombro/shared/ui-primitives';

@Component({
  imports: [CardComponent],
  // other component properties
})
```

##### Basic

```html
<ombro-primitive-card><span>Example text</span></ombro-primitive-card>
```

##### Extended

To display header and/or footer, use `<ng-template>` with appropriate reference (`#header` | `#footer`).

```html
<ombro-primitive-card>
  <ng-template #header><span>Example header</span></ng-template>
  <span>Example text</span>
  <ng-template #footer><span>Example footer</span></ng-template>
</ombro-primitive-card>
```

**Possible inputs:**

| Input       | Type      | Default | Description                                                          |
| :---------- | :-------- | :------ | :------------------------------------------------------------------- |
| `highlight` | `boolean` | `false` | Toggles the visibility of the card's highlight bar on the left side. |

---

### User Avatar Badge

Used to display a link showing an avatar and a username. Uses `Avatar` component from this library.

#### Usage

```ts
import { UserAvatarBadgeComponent } from '@ombro/shared/ui-primitives';

@Component({
  imports: [UserAvatarBadgeComponent],
  // other component properties
})
```

```html
<ombro-primitive-user-avatar-badge
  [avatarUrl]="exampleAvatarUrl()"
  [name]="exampleUsername()"
  [profileLink]="exampleLink()"
/>
```

**Possible inputs:**

| Input         | Type             | Default | Description                                                                          |
| :------------ | :--------------- | :------ | :----------------------------------------------------------------------------------- |
| `avatarUrl`   | `string \| null` |         | Url to avatar.                                                                       |
| `profileLink` | `string \| null` |         | Link to user's profile.                                                              |
| `name`        | `string \| null` | `null`  | Username to display in badge and for avatar fallback if `avatarUrl` is not provided. |
| `onlyAvatar`  | `boolean`        | `false` | Toggles displaying of username.                                                      |

## Adding new components

To add new component follow the steps bellow:

1. Run component generator command

```shell
npx nx g @nx/angular:component libs/shared/ui-primitives/src/lib/[component_name]/[component_name] --type=component --style=scss
```

- `[component_name]` value should be changed to new component name.
- `--style` flag can take following values: `scss`, `css`, `none` (default `scss`).

2. Export the component in the main [`index.ts`](./src/index.ts).
3. Update this `README.md` file under the **Components included** section.

## Running unit tests

Run `nx test ui-primitives` to execute the unit tests.
