import { EnvConfig } from '../app/core/config/interfaces/env-config.interface';

export const environment: EnvConfig = {
  production: false,
  bypassAuth: false,
  api: { domain: '', baseUrl: '/api/v1' },
  coreFeatures: {},
  addonFeatures: {},
  primeUiLicenseKey: '',
} as const;
