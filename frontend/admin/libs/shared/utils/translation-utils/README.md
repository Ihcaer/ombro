# translation-utils

**Serialize translation keys with parameters into a single string, and parse them back when needed.**

This library solves a common problem: when an API expects a plain string, but you need to preserve both a translation key _and_ its parameters for later use with Transloco and MessageFormat.

```ts
// Create: combine key + params into one string
translationMessage('validation.minLength', { min: 8 });
// => 'validation.minLength|{"min":8}'

// Parse: extract key and params back out
parseTranslationMessage('validation.minLength|{"min":8}');
// => { key: 'validation.minLength', params: { min: 8 } }
```

## Features

- **Framework-agnostic** – Core utilities have zero dependencies on Angular or Transloco
- **Simple format** – `<key>|<JSON-params>` serializes cleanly to a string
- **Type-safe** – Full TypeScript support for the utility API
- **MessageFormat compatible** – Parameters pass through unchanged for Transloco to handle
- **Angular Signals support** – Optional services (`RootTranslocoService`, `DateFormatterService`) for signal-based translations and date formatting

## Installation

```ts
import { translationMessage, parseTranslationMessage } from '@ombro/translation-utils';
```

## Core Utilities

### Creating a translation message

Use `translationMessage()` to combine a translation key with optional parameters:

```ts
translationMessage('validation.required');
// => 'validation.required'

translationMessage('validation.minLength', { min: 8 });
// => 'validation.minLength|{"min":8}'

translationMessage('validation.passwordStrength', { count: 8, type: 'password' });
// => 'validation.passwordStrength|{"count":8,"type":"password"}'
```

The returned value is always a string, suitable for any API that accepts only strings.

### Parsing a translation message

Use `parseTranslationMessage()` to recover the structured data:

```ts
parseTranslationMessage('validation.minLength|{"min":8}');
// => { key: 'validation.minLength', params: { min: 8 } }

parseTranslationMessage('validation.required');
// => { key: 'validation.required' }
```

### Using with Transloco

After parsing, pass the result directly to Transloco:

```ts
const { key, params } = parseTranslationMessage(message);
translate(key, params);
// Or in templates:
{{ message.key | transloco: message.params }}
```

The library doesn't interpret parameters—MessageFormat syntax (plurals, etc.) is handled entirely by Transloco.

## Message Format

| Input                                              | Serialized Output |
| -------------------------------------------------- | ----------------- |
| `translationMessage('key')`                        | `key`             |
| `translationMessage('key', { min: 8 })`            | `key              | {"min":8}`            |
| `translationMessage('key', { value: 'foo\|bar' })` | `key              | {"value":"foo\|bar"}` |

The separator (`|`) only divides the key from the JSON payload. Since parameters are JSON-encoded, values containing the separator are fully supported.

## Angular Services (Optional)

### RootTranslocoService

When using Transloco with a provided scope in Angular components, accessing root-level translations requires the current language parameter. This service provides a clean, DRY solution using Angular Signals.

**Setup** – Provide at component level:

```ts
@Component({})
export class SampleComponent {
  private readonly rootTransloco = inject(RootTranslocoService);
}
```

**Usage**:

```ts
// Simple translation
readonly title = this.rootTransloco.translate('common.title');
// Template: <h1>{{ title() }}</h1>

// Typed object translation
readonly buttons = this.rootTransloco.translateObject<{ cancel: string; submit: string }>('common.buttons');
// Template: <button>{{ buttons().cancel }}</button>
```

**API**:

```ts
translate(key: string, params?: Record<string, unknown>): Signal<string | undefined>
translateObject<T extends object>(key: string, params?: Record<string, unknown>): Signal<T | undefined>
```

### DateFormatterService

Formats dates with relative day labels (today, yesterday) using translated strings, combined with locale-aware time formatting.

**Setup** – Provide at component or module level:

```ts
@Component({})
export class SampleComponent {
  private readonly dateFormatter = inject(DateFormatterService);
}
```

**Usage**:

```ts
readonly dateSignal = this.dateFormatter.formatRelativeDateTime(new Date());
// Template: <span>{{ dateSignal() }}</span>
// Output examples: "Today, 2:30 PM" or "Yesterday, 10:15 AM" or "January 1, 2024, 3:45 PM"
```

The service automatically:

- Detects if the date is today, yesterday, or another day using midnight comparisons
- Uses translations from `common.date` for "today" and "yesterday" labels via `RootTranslocoService`
- Formats time according to the active language's locale using `Intl.DateTimeFormat`
- Formats full dates (long style) for days other than today/yesterday
- Works with both `Date` objects and `Signal<Date>` inputs
- Returns a `Signal<string>` that updates reactively

**Translation setup**:

```json
{
  "common": {
    "date": {
      "today": "Today",
      "yesterday": "Yesterday"
    }
  }
}
```

**API**:

```ts
class DateFormatterService {
  formatRelativeDateTime(dateInput: Date | Signal<Date>): Signal<string>;
}
```

**Implementation details**:

The service uses `resolveRelativeDayTime()` internally to determine the day classification:

- **today**: date falls on the same calendar day as now
- **yesterday**: date falls on the previous calendar day
- **other**: any other date, formatted using long date style

Time is always formatted using the short time style based on the active Transloco language.

## Use Cases

### Form Validators

Angular Signal Forms validators accept a string `message`:

```ts
import { minLength } from '@angular/forms';
import { translationMessage } from '@ombro/translation-utils';

minLength(8, {
  message: translationMessage('validation.minLength', { min: 8 }),
});
// Validator receives: 'validation.minLength|{"min":8}'
```

Later, parse and translate:

```ts
import { parseTranslationMessage } from '@ombro/translation-utils';

const { key, params } = parseTranslationMessage(error.message);
translate(key, params);
```

### Notifications, Errors, Logging

Anywhere a string is required but you need to preserve translation context:

```ts
throw new Error(translationMessage('errors.unauthorized', { action: 'delete' }));

// Later, when displaying the error:
const { key, params } = parseTranslationMessage(error.message);
showToast(translate(key, params));
```

### Relative Date Display

Use `DateFormatterService` for consistent, translated date formatting:

```ts
@Component({})
export class TimelineComponent {
  private readonly dateFormatter = inject(DateFormatterService);

  readonly events = input.required<{ id: string; date: Date }[]>();

  formattedDate(event: { id: string; date: Date }) {
    return this.dateFormatter.formatRelativeDateTime(event.date);
  }
}
```

Template:

```html
<div *for="let event of events()">
  <span>{{ formattedDate(event)() }}</span>
</div>
```

## API Reference

### Core Functions

#### `translationMessage(key, params?)`

```ts
function translationMessage(key: string, params?: Record<string, unknown>): string;
```

Creates a serialized translation message.

#### `parseTranslationMessage(message)`

```ts
function parseTranslationMessage(message: string): TranslationMessage;
```

Parses a serialized message back into structured data.

#### `TranslationMessage`

```ts
type TranslationMessage = {
  key: string;
  params?: Record<string, unknown>;
};
```

### Angular Services

#### `RootTranslocoService`

```ts
class RootTranslocoService {
  translate(key: string, params?: Record<string, unknown>): Signal<string | undefined>;
  translateObject<T extends object>(
    key: string,
    params?: Record<string, unknown>,
  ): Signal<T | undefined>;
}
```

#### `DateFormatterService`

```ts
class DateFormatterService {
  formatRelativeDateTime(dateInput: Date | Signal<Date>): Signal<string>;
}
```

## Design Philosophy

This library does **one thing** at its core: serialize and deserialize translation keys with their parameters.

The Angular services (`RootTranslocoService`, `DateFormatterService`) are optional utilities that build on this foundation to provide common functionality for Angular applications.

The library intentionally **does not** provide:

- Custom validators
- Translation logic
- MessageFormat parsing

This focused design keeps the library reusable across validation, errors, notifications, UI components, date formatting, and any other part of an application.

## Running Tests

```bash
nx test translation-utils
```
