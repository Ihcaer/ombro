# admin-widgets-common

A general-purpose collection of domain-aware UI components (widgets) for Angular applications.

Components in this library serve as a bridge between pure presentation and business domain logic. They are aware of API contracts and data models to seamlessly map status codes, enums, or DTO properties to context-aware visuals, colors, and accessibility traits.

## Architectural role & module boundaries

This library belongs to the `widget` architectural scope. It isolates micro-business UI elements from full feature views/pages.

**Selector prefix:** `ombro-awc` - abbreviation for _ombro-admin-widgets-common_.

### Dependencies

- `@ombro/api-client` - DTOs access
- `@ombro/ui-icons` - Icon names type

## Included components

| Component                    | Description                                                                                                                                        | API types                                                                           | Key inputs                                                              |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `VerificationBadgeComponent` | Renders admin verification badges with automatic status-to-color mapping and tooltips.                                                             | `AdminDtoVerification` (from `@ombro/api-client`)                                   | `verification` - Verification status. Uses `AdminDtoVerification` type. |
| Privileges maps              | Maps used to display privileges in right order and with right icon. These maps are here because they need access to the types from the api client. | `AdminDtoPrivilegesItem` (from `api-client`)<br>`IconName` (from `@ombro/ui-icons`) |                                                                         |

## Usage example

```ts
import { VerificationBadgeComponent } from '@ombro/admin/widgets/common';

@Component({
  imports: [VerificationBadgeComponent]
  template: `
    <ombro-awc-verification-badge [verification]="verification()" />
  `
  // other properties...
})
export class ExampleComponent {
  verification = signal<AdminDtoVerification>("VERIFIED");
}
```
