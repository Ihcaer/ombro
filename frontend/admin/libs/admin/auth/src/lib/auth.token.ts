import { InjectionToken } from '@angular/core';

type AuthConfig = { bypassAuth?: boolean };

export const AUTH_CONFIG = new InjectionToken<AuthConfig>('AUTH_CONFIG');
