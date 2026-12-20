import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
  isDevMode,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { appRoutes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import { DefaultPreset } from '@ombro/themes';
import { provideMaterialSymbols } from '@ombro/shared/ui/ui-icons';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptors } from '@ombro/admin-auth';
import { TranslocoHttpLoader } from './transloco-loader';
import { provideTransloco, provideTranslocoTranspiler } from '@jsverse/transloco';
import { provideTranslocoPersistLang } from '@jsverse/transloco-persist-lang';
import {
  availableLanguagesCodes,
  defaultLanguage,
  LOCAL_STORAGE_LANGUAGE_KEY,
} from './core/config/i18n/i18n.config';
import { environment } from '../environments/environment.example';
import { NoEvalTranslocoTranspiler } from '@ombro/shared/utils/translation-utils';
import { apiPrefixInterceptor } from './core/interceptors/api-prefix/api-prefix.interceptor';
import { AUTH_CONFIG } from '../../../../libs/admin/auth/src/lib/tokens/auth.token';
import { demoInterceptor } from './demo/demo.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: AUTH_CONFIG,
      useValue: { bypassAuth: !environment.production && environment.bypassAuth },
    },
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes, withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([...authInterceptors(), apiPrefixInterceptor, demoInterceptor]),
    ),
    providePrimeNG({
      theme: {
        preset: DefaultPreset,
        options: {
          darkModeSelector: '.dark-mode',
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng',
          },
        },
      },
      license: environment.primeUiLicenseKey,
    }),
    provideMaterialSymbols(),
    provideTransloco({
      config: {
        availableLangs: availableLanguagesCodes,
        defaultLang: defaultLanguage,
        fallbackLang: availableLanguagesCodes[0],
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoTranspiler(NoEvalTranslocoTranspiler),
    provideTranslocoPersistLang({
      storageKey: LOCAL_STORAGE_LANGUAGE_KEY,
      storage: { useValue: localStorage },
    }),
  ],
};
