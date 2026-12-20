# admin-util-dom

A utility library containing reusable DOM-related functionality for the application.

The library provides utilities that interact with Angular views and DOM rendering mechanisms. It is intended to centralize DOM-related helpers and abstractions used across the application.

> **Scope:** This library is application-specific (`admin-panel`) and is not intended to be published or reused across independent projects.

## Features

Currently, the library provides:

- **Panel header portal** – allows routed components to render custom content inside the application's panel header (in `<main>`) using Angular CDK Portals.

### Panel header portal

The Panel Header Portal allows a component to render content in the panel header (in `<main>`) without introducing a direct dependency on the layout component.

It uses Angular CDK's TemplatePortal and CdkPortalOutlet to render Angular templates in a designated location within the layout.

#### Usage

Import `PanelHeaderPortalDirective` into the component where you want to define header content:

```ts
@Component({
  imports: [PanelHeaderPortalDirective],
  template: `
    <ng-template appPanelHeaderPortal>
      <button type="button">Click</button>
    </ng-template>
  `,
})
export class ExampleComponent {}
```

The layout component must provide `PanelHeaderPortalService` and declare a `CdkPortalOutlet` at the desired rendering location:

```ts
@Component({
  imports: [CdkPortalOutlet],
  providers: [PanelHeaderPortalService],
  template: `
    <ng-template [cdkPortalOutlet]="headerPortal.portal()" />
    <router-outlet />
  `,
})
export class LayoutComponent {
  protected readonly headerPortal = inject(PanelHeaderPortalService);
}
```

#### Behavior

- Content is registered when the directive is initialized.
- Registered content is rendered in the layout's portal outlet.
- Content is automatically unregistered when the directive is destroyed.
- The portal preserves Angular bindings, event handlers and dependency injection context.
- Only one portal can be active in a given outlet at a time. Registering another portal replaces the previously registered one.

## Dependencies

- Angular
- Angular CDK

## Architecture

The library is organized around DOM-related utilities and abstractions. Additional functionality can be added as the application evolves, provided it falls within the library's responsibility.

The library is application-specific and should only contain functionality that is relevant to its owning application.
