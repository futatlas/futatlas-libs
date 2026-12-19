import axios from 'axios';
import { apiErrorSchema, type ApiErrorDetail, type ApiErrorResponse } from '@contracts';

export interface FutAtlasApiErrorOptions {
  statusCode: number;
  code: string;
  message: string;
  params?: Record<string, string | number | boolean> | undefined;
  details?: ApiErrorDetail[] | undefined;
  timestamp?: string | undefined;
  path?: string | undefined;
  isNetworkError?: boolean | undefined;
  cause?: unknown;
}

export class FutAtlasApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly params?: Record<string, string | number | boolean> | undefined;
  readonly details?: ApiErrorDetail[] | undefined;
  readonly timestamp?: string | undefined;
  readonly path?: string | undefined;
  readonly isNetworkError: boolean;

  constructor(options: FutAtlasApiErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'FutAtlasApiError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.params = options.params;
    this.details = options.details;
    this.timestamp = options.timestamp;
    this.path = options.path;
    this.isNetworkError = options.isNetworkError ?? false;
  }

  static fromApiErrorResponse(payload: ApiErrorResponse, cause?: unknown): FutAtlasApiError {
    return new FutAtlasApiError({
      statusCode: payload.statusCode,
      code: payload.code,
      message: payload.message,
      params: payload.params,
      details: payload.details,
      timestamp: payload.timestamp,
      path: payload.path,
      isNetworkError: false,
      cause,
    });
  }

  static fromUnknown(error: unknown): FutAtlasApiError {
    if (error instanceof FutAtlasApiError) {
      return error;
    }

    if (axios.isAxiosError(error)) {
      if (error.response === undefined) {
        return new FutAtlasApiError({
          statusCode: 0,
          code: 'NETWORK_ERROR',
          message: error.message || 'Network request failed',
          isNetworkError: true,
          cause: error,
        });
      }

      const parsed = apiErrorSchema.safeParse(error.response.data);
      if (parsed.success) {
        return FutAtlasApiError.fromApiErrorResponse(parsed.data, error);
      }

      return new FutAtlasApiError({
        statusCode: error.response.status,
        code: 'HTTP_ERROR',
        message: error.message || `HTTP error ${String(error.response.status)}`,
        path: error.config?.url,
        isNetworkError: false,
        cause: error,
      });
    }

    return new FutAtlasApiError({
      statusCode: 0,
      code: 'UNKNOWN_ERROR',
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
      isNetworkError: false,
      cause: error,
    });
  }
}
