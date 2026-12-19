import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

export interface RecordedRequest {
  method: string;
  url: string;
  params: unknown;
  data: unknown;
  headers: Record<string, string | undefined>;
}

export interface MockAdapterResponse {
  status: number;
  data?: unknown;
  networkErrorMessage?: string;
}

export function createMockAdapter(
  handler: (request: RecordedRequest, callIndex: number) => MockAdapterResponse,
): { adapter: AxiosAdapter; requests: RecordedRequest[] } {
  const requests: RecordedRequest[] = [];

  const adapter: AxiosAdapter = async (
    config: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    const rawHeaders = AxiosHeaders.from(config.headers);
    const recorded: RecordedRequest = {
      method: (config.method ?? 'get').toUpperCase(),
      url: config.url ?? '',
      params: config.params,
      data: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
      headers: {
        authorization: rawHeaders.get('Authorization')?.toString(),
        acceptLanguage: rawHeaders.get('Accept-Language')?.toString(),
      },
    };

    const callIndex = requests.length;
    requests.push(recorded);

    const mock = handler(recorded, callIndex);

    if (mock.networkErrorMessage !== undefined) {
      throw new AxiosError(mock.networkErrorMessage, AxiosError.ERR_NETWORK, config);
    }

    const response: AxiosResponse = {
      data: mock.data,
      status: mock.status,
      statusText: String(mock.status),
      headers: {},
      config,
    };

    if (mock.status >= 400) {
      throw new AxiosError(
        `Request failed with status code ${String(mock.status)}`,
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        response,
      );
    }

    return response;
  };

  return { adapter, requests };
}
