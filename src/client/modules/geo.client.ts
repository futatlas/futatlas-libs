import type { AxiosInstance } from 'axios';
import type {
  CreateGeoLocationInput,
  GeoLocationDetailResponse,
  GeoLocationResponse,
  GeoLocationTreeNode,
  ListGeoLocationsQuery,
  PaginatedResponse,
  UniverseGeoOverrideResponse,
  UpdateGeoLocationPayload,
  UpsertUniverseGeoOverrideInput,
} from '@contracts';

export function createGeoClient(http: AxiosInstance) {
  return {
    async listGlobal(
      query?: ListGeoLocationsQuery,
    ): Promise<PaginatedResponse<GeoLocationResponse>> {
      const { data } = await http.get<PaginatedResponse<GeoLocationResponse>>('/geo/locations', {
        ...(query !== undefined ? { params: query } : {}),
      });
      return data;
    },

    async getGlobalDetail(geoLocationId: string): Promise<GeoLocationDetailResponse> {
      const { data } = await http.get<GeoLocationDetailResponse>(
        `/geo/locations/${encodeURIComponent(geoLocationId)}`,
      );
      return data;
    },

    async createGlobal(payload: CreateGeoLocationInput): Promise<GeoLocationResponse> {
      const { data } = await http.post<GeoLocationResponse>('/geo/locations', payload);
      return data;
    },

    async updateGlobal(
      geoLocationId: string,
      payload: UpdateGeoLocationPayload,
    ): Promise<GeoLocationResponse> {
      const { data } = await http.patch<GeoLocationResponse>(
        `/geo/locations/${encodeURIComponent(geoLocationId)}`,
        payload,
      );
      return data;
    },

    async removeGlobal(geoLocationId: string): Promise<void> {
      await http.delete(`/geo/locations/${encodeURIComponent(geoLocationId)}`);
    },

    async getUniverseTree(universeId: string): Promise<GeoLocationTreeNode[]> {
      const { data } = await http.get<GeoLocationTreeNode[]>(
        `/universes/${encodeURIComponent(universeId)}/geo/tree`,
      );
      return data;
    },

    async createCustomLocation(
      universeId: string,
      payload: CreateGeoLocationInput,
    ): Promise<GeoLocationResponse> {
      const { data } = await http.post<GeoLocationResponse>(
        `/universes/${encodeURIComponent(universeId)}/geo/custom`,
        payload,
      );
      return data;
    },

    async listOverrides(universeId: string): Promise<UniverseGeoOverrideResponse[]> {
      const { data } = await http.get<UniverseGeoOverrideResponse[]>(
        `/universes/${encodeURIComponent(universeId)}/geo/overrides`,
      );
      return data;
    },

    async upsertOverride(
      universeId: string,
      geoLocationId: string,
      payload: UpsertUniverseGeoOverrideInput,
    ): Promise<UniverseGeoOverrideResponse> {
      const { data } = await http.put<UniverseGeoOverrideResponse>(
        `/universes/${encodeURIComponent(universeId)}/geo/overrides/${encodeURIComponent(geoLocationId)}`,
        payload,
      );
      return data;
    },

    async removeOverride(universeId: string, geoLocationId: string): Promise<void> {
      await http.delete(
        `/universes/${encodeURIComponent(universeId)}/geo/overrides/${encodeURIComponent(geoLocationId)}`,
      );
    },
  };
}
