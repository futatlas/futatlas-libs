import { describe, expect, it, vi } from 'vitest';
import { createFutAtlasClient, FutAtlasApiError } from '@client';
import { createMockAdapter } from './helpers.js';

const BASE_URL = 'https://api.futatlas.dev/api/v1';

describe('FutAtlas HTTP client core', () => {
  it('injects Authorization and Accept-Language headers via callbacks', async () => {
    const { adapter, requests } = createMockAdapter(() => ({
      status: 200,
      data: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'dev@futatlas.dev',
        displayName: 'FutAtlas Dev',
        avatarUrl: null,
        role: 'ADMIN',
        preferredLocale: 'pt-BR',
        isActive: true,
        createdAt: '2026-12-18T19:00:00.000Z',
      },
    }));

    const client = createFutAtlasClient({
      baseURL: BASE_URL,
      getAccessToken: () => 'access-token-123',
      getLocale: () => 'pt-BR',
      adapter,
    });

    await client.iam.getMe();

    expect(requests).toHaveLength(1);
    expect(requests[0]?.headers.authorization).toBe('Bearer access-token-123');
    expect(requests[0]?.headers.acceptLanguage).toBe('pt-BR');
  });

  it('normalizes structured API error payloads into FutAtlasApiError', async () => {
    const { adapter } = createMockAdapter(() => ({
      status: 409,
      data: {
        statusCode: 409,
        code: 'UNIVERSE_SLUG_ALREADY_EXISTS',
        message: 'A universe with this slug already exists.',
        params: { slug: 'conamerica-v1' },
        details: [{ field: 'slug', message: 'Slug already in use.' }],
        timestamp: '2026-12-18T19:00:00.000Z',
        path: '/api/v1/universes',
      },
    }));

    const client = createFutAtlasClient({ baseURL: BASE_URL, adapter });

    await expect(
      client.universe.create({ name: 'CONAMERICA', slug: 'conamerica-v1' }),
    ).rejects.toMatchObject({
      name: 'FutAtlasApiError',
      statusCode: 409,
      code: 'UNIVERSE_SLUG_ALREADY_EXISTS',
      params: { slug: 'conamerica-v1' },
      isNetworkError: false,
    });
  });

  it('normalizes network failures into FutAtlasApiError with isNetworkError true', async () => {
    const { adapter } = createMockAdapter(() => ({
      status: 0,
      networkErrorMessage: 'Network Error',
    }));

    const client = createFutAtlasClient({ baseURL: BASE_URL, adapter });

    let caughtError: unknown;
    try {
      await client.universe.list();
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(FutAtlasApiError);
    if (caughtError instanceof FutAtlasApiError) {
      expect(caughtError.code).toBe('NETWORK_ERROR');
      expect(caughtError.statusCode).toBe(0);
      expect(caughtError.isNetworkError).toBe(true);
    }
  });

  it('refreshes the token once for concurrent 401 responses and retries original requests', async () => {
    let activeToken = 'expired-token';
    const onRefreshToken = vi.fn(async () => {
      activeToken = 'fresh-token';
      return activeToken;
    });
    const onUnauthorized = vi.fn();

    const { adapter, requests } = createMockAdapter((request) => {
      if (request.headers.authorization !== 'Bearer fresh-token') {
        return {
          status: 401,
          data: {
            statusCode: 401,
            code: 'TOKEN_EXPIRED',
            message: 'Access token expired.',
            timestamp: '2026-12-18T19:00:00.000Z',
            path: request.url,
          },
        };
      }

      return {
        status: 200,
        data: { data: [], meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 } },
      };
    });

    const client = createFutAtlasClient({
      baseURL: BASE_URL,
      getAccessToken: () => activeToken,
      onRefreshToken,
      onUnauthorized,
      adapter,
    });

    const [first, second] = await Promise.all([client.universe.list(), client.iam.listUsers()]);

    expect(first.data).toEqual([]);
    expect(second.data).toEqual([]);
    expect(onRefreshToken).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(requests).toHaveLength(4);
  });

  it('invokes onUnauthorized and avoids infinite loops when token refresh fails', async () => {
    const onRefreshToken = vi.fn(async () => null);
    const onUnauthorized = vi.fn();

    const { adapter, requests } = createMockAdapter((request) => ({
      status: 401,
      data: {
        statusCode: 401,
        code: 'TOKEN_EXPIRED',
        message: 'Access token expired.',
        timestamp: '2026-12-18T19:00:00.000Z',
        path: request.url,
      },
    }));

    const client = createFutAtlasClient({
      baseURL: BASE_URL,
      getAccessToken: () => 'expired-token',
      onRefreshToken,
      onUnauthorized,
      adapter,
    });

    await expect(client.iam.getMe()).rejects.toBeInstanceOf(FutAtlasApiError);
    expect(onRefreshToken).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(1);
  });

  it('does not trigger token refresh on auth login 401 failures', async () => {
    const onRefreshToken = vi.fn(async () => 'new-token');
    const onUnauthorized = vi.fn();

    const { adapter } = createMockAdapter(() => ({
      status: 401,
      data: {
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
        timestamp: '2026-12-18T19:00:00.000Z',
        path: '/api/v1/auth/login',
      },
    }));

    const client = createFutAtlasClient({
      baseURL: BASE_URL,
      onRefreshToken,
      onUnauthorized,
      adapter,
    });

    await expect(
      client.iam.login({ email: 'user@futatlas.dev', password: 'wrong' }),
    ).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
      statusCode: 401,
    });

    expect(onRefreshToken).not.toHaveBeenCalled();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
