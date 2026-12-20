export interface EnvConfig {
  readonly production: boolean;
  readonly bypassAuth: boolean;
  readonly api: {
    readonly domain: string;
    readonly baseUrl: string;
  };
  readonly coreFeatures: {};
  readonly addonFeatures: {};
  readonly primeUiLicenseKey: string;
}
