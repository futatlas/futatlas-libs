import type { AxiosAdapter } from 'axios';
import type { Locale } from '@contracts';

export type MaybePromise<T> = T | Promise<T>;

export interface FutAtlasClientConfig {
  /** Base API URL including version prefix, e.g. "https://api.futatlas.dev/api/v1" */
  baseURL: string;
  /** Returns the current JWT access token from the consumer's auth store. */
  getAccessToken?: (() => MaybePromise<string | null | undefined>) | undefined;
  /** Refreshes the session on 401 and returns the new access token (or null on failure). */
  onRefreshToken?: (() => Promise<string | null | undefined>) | undefined;
  /** Invoked when authentication cannot be recovered after a 401 response. */
  onUnauthorized?: (() => MaybePromise<void>) | undefined;
  /** Returns the active UI locale to send via the Accept-Language header. */
  getLocale?: (() => MaybePromise<Locale | null | undefined>) | undefined;
  /** Request timeout in milliseconds. Defaults to 15000. */
  timeoutMs?: number | undefined;
  /** Sends cookies on cross-site requests (required for HttpOnly refresh tokens). Defaults to true. */
  withCredentials?: boolean | undefined;
  /** Optional custom Axios adapter (useful for deterministic unit testing). */
  adapter?: AxiosAdapter | undefined;
}
