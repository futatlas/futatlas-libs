import type { AxiosInstance, CreateAxiosDefaults, InternalAxiosRequestConfig } from 'axios';
import type { FutAtlasClientConfig } from './types';
import axios from 'axios';
import { FutAtlasApiError } from './api-error';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

function shouldSkipRefresh(url: string | undefined): boolean {
  if (url === undefined) {
    return false;
  }
  return AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

export function createHttpClient(config: FutAtlasClientConfig): AxiosInstance {
  const axiosConfig: CreateAxiosDefaults = {
    baseURL: config.baseURL,
    timeout: config.timeoutMs ?? 15_000,
    withCredentials: config.withCredentials ?? true,
    headers: {
      Accept: 'application/json',
    },
  };

  if (config.adapter !== undefined) {
    axiosConfig.adapter = config.adapter;
  }

  const http = axios.create(axiosConfig);
  let activeRefreshPromise: Promise<string | null | undefined> | null = null;

  http.interceptors.request.use(async (requestConfig) => {
    if (config.getAccessToken !== undefined) {
      const token = await config.getAccessToken();
      if (token) {
        requestConfig.headers.set('Authorization', `Bearer ${token}`);
      }
    }

    if (config.getLocale !== undefined) {
      const locale = await config.getLocale();
      if (locale) {
        requestConfig.headers.set('Accept-Language', locale);
      }
    }

    return requestConfig;
  });

  http.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) {
        return Promise.reject(FutAtlasApiError.fromUnknown(error));
      }

      const originalRequest = error.config as RetryableRequestConfig | undefined;
      const isUnauthorized = error.response?.status === 401;

      if (
        isUnauthorized &&
        originalRequest !== undefined &&
        originalRequest._retry !== true &&
        !shouldSkipRefresh(originalRequest.url) &&
        config.onRefreshToken !== undefined
      ) {
        originalRequest._retry = true;

        try {
          activeRefreshPromise ??= config.onRefreshToken().finally(() => {
            activeRefreshPromise = null;
          });

          const refreshedToken = await activeRefreshPromise;

          if (refreshedToken) {
            originalRequest.headers.set('Authorization', `Bearer ${refreshedToken}`);
            return await http.request(originalRequest);
          }

          await config.onUnauthorized?.();
        } catch {
          await config.onUnauthorized?.();
        }
      }

      return Promise.reject(FutAtlasApiError.fromUnknown(error));
    },
  );

  return http;
}
