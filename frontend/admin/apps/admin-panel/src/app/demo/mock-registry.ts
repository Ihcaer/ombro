import { HttpRequest, HttpResponse } from '@angular/common/http';
import {
  mockCheckRegistrationEligibility,
  mockFinalizeAdminRegistration,
  mockLoginResponse,
  mockLogoutResponse,
  mockRefreshTokenResponse,
  mockRequestPasswordReset,
  mockResetPassword,
} from './response-mocks/auth-responses.mock';
import {
  mockAdminOwnProfileResponse,
  mockAdminProfileResponse,
  mockChangePasswordResponse,
} from './response-mocks/admin-profile-responses.mock';
import { getRandomDelayMs } from './helpers/random-delay';

type RestMethod = 'POST' | 'GET' | 'PATCH' | 'PUT' | 'DELETE';
type MockHandler = (req: HttpRequest<unknown>) => HttpResponse<unknown>;

type Mock = {
  config: { method: RestMethod; path: string };
  handler: MockHandler;
  delayMs: number;
  matchType: 'exact' | 'contains';
};
export type MockResponse = Pick<HttpResponse<unknown>, 'status' | 'body'>;

const endpoints = {
  login: '/public/auth/login',
  refresh: '/admin/auth/refresh',
  logout: '/admin/auth/logout',
  forgotPassword: '/public/auth/recovery/forgot',
  resetPassword: '/public/auth/recovery/reset',
  registrationInvite: '/public/auth/register/invite/',
  registrationConfirm: '/public/auth/register/confirm',
  changePassword: '/admin/auth/change-password',
  adminProfile: '/admin/team/profile/',
} as const;

export const MOCK_REGISTRY: Mock[] = [
  {
    config: { method: 'POST', path: endpoints.login },
    handler: () => new HttpResponse(mockLoginResponse),
    delayMs: getRandomDelayMs(200),
    matchType: 'exact',
  },
  {
    config: { method: 'POST', path: endpoints.refresh },
    handler: () => new HttpResponse(mockRefreshTokenResponse),
    delayMs: getRandomDelayMs(200),
    matchType: 'exact',
  },
  {
    config: { method: 'POST', path: endpoints.logout },
    handler: () => new HttpResponse(mockLogoutResponse),
    delayMs: getRandomDelayMs(100, 100),
    matchType: 'exact',
  },
  {
    config: { method: 'POST', path: endpoints.forgotPassword },
    handler: () => new HttpResponse(mockRequestPasswordReset),
    delayMs: getRandomDelayMs(400),
    matchType: 'exact',
  },
  {
    config: { method: 'PATCH', path: endpoints.resetPassword },
    handler: () => new HttpResponse(mockResetPassword),
    delayMs: getRandomDelayMs(300),
    matchType: 'exact',
  },
  {
    config: { method: 'GET', path: endpoints.registrationInvite },
    handler: () => new HttpResponse(mockCheckRegistrationEligibility),
    delayMs: getRandomDelayMs(400),
    matchType: 'contains',
  },
  {
    config: { method: 'PATCH', path: endpoints.registrationConfirm },
    handler: () => new HttpResponse(mockFinalizeAdminRegistration),
    delayMs: getRandomDelayMs(900),
    matchType: 'exact',
  },
  {
    config: { method: 'PATCH', path: endpoints.changePassword },
    handler: () => new HttpResponse(mockChangePasswordResponse),
    delayMs: getRandomDelayMs(400),
    matchType: 'exact',
  },
  {
    config: { method: 'GET', path: endpoints.adminProfile },
    handler: (req) =>
      new HttpResponse(
        req.url.endsWith('me') ? mockAdminOwnProfileResponse : mockAdminProfileResponse,
      ),
    delayMs: getRandomDelayMs(500),
    matchType: 'contains',
  },
] as const;
