import { HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { demoInterceptor } from './demo.interceptor';
import type { MockResponse } from './mock-registry';
import {
  mockCheckRegistrationEligibility,
  mockLoginResponse,
} from './response-mocks/auth-responses.mock';
import {
  mockAdminOwnProfileResponse,
  mockAdminProfileResponse,
  mockChangePasswordResponse,
} from './response-mocks/admin-profile-responses.mock';

describe('demoInterceptor', () => {
  const next: HttpHandlerFn = vi.fn(() => of(new HttpResponse({ status: 500 })));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each<{
    method: string;
    url: string;
    expected: MockResponse;
    desc: string;
  }>([
    {
      method: 'POST',
      url: '/api/v1/public/auth/login',
      expected: mockLoginResponse,
      desc: 'login',
    },
    {
      method: 'PATCH',
      url: '/api/v1/admin/auth/change-password',
      expected: mockChangePasswordResponse,
      desc: 'change password',
    },
    {
      method: 'GET',
      url: '/api/v1/admin/team/profile/me',
      expected: mockAdminOwnProfileResponse,
      desc: 'own admin profile',
    },
    {
      method: 'GET',
      url: '/api/v1/admin/team/profile/2',
      expected: mockAdminProfileResponse,
      desc: 'other admin profile',
    },
    {
      method: 'GET',
      url: '/api/v1/public/auth/register/invite/demo-token',
      expected: mockCheckRegistrationEligibility,
      desc: 'registration invite',
    },
  ])('should return the mock response for $desc', async ({ method, url, expected }) => {
    const request = new HttpRequest(method, url, null);
    const responsePromise = firstValueFrom(demoInterceptor(request, next));

    await vi.advanceTimersByTimeAsync(1200);
    const response = (await responsePromise) as HttpResponse<unknown>;

    expect(response).toBeInstanceOf(HttpResponse);
    expect(response.status).toBe(expected.status);
    expect(response.body).toEqual(expected.body ?? null);
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward unmatched requests', async () => {
    const request = new HttpRequest('GET', '/api/v1/unmatched', null);

    const response = (await firstValueFrom(
      demoInterceptor(request, next),
    )) as HttpResponse<unknown>;

    expect(next).toHaveBeenCalledWith(request);
    expect(response.status).toBe(500);
  });
});
