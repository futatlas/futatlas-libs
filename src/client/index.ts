import { CONTRACTS_SCHEMA_VERSION } from '../contracts';
import { createHttpClient } from './core/http-client';
import type { FutAtlasClientConfig } from './core/types';
import {
  createClubsClient,
  createDataTransferClient,
  createGeoClient,
  createGovernanceClient,
  createIamClient,
  createStadiumsClient,
  createUniverseClient,
} from './modules';

export const CLIENT_CONTRACTS_VERSION = CONTRACTS_SCHEMA_VERSION;

export { FutAtlasApiError, type FutAtlasApiErrorOptions } from './core/api-error';
export type { FutAtlasClientConfig, MaybePromise } from './core/types';

export function createFutAtlasClient(config: FutAtlasClientConfig) {
  const http = createHttpClient(config);

  return {
    http,
    iam: createIamClient(http, config.baseURL),
    universe: createUniverseClient(http),
    geo: createGeoClient(http),
    governance: createGovernanceClient(http),
    stadiums: createStadiumsClient(http),
    clubs: createClubsClient(http),
    dataTransfer: createDataTransferClient(http),
  };
}

export type FutAtlasClient = ReturnType<typeof createFutAtlasClient>;
