import type { AxiosInstance } from 'axios';
import type {
  ChangeUniverseStatusPayload,
  CreateUniverseInput,
  ListUniversesQuery,
  PaginatedResponse,
  UniverseDetailResponse,
  UniverseResponse,
  UpdateUniversePayload,
} from '@contracts';

export function createUniverseClient(http: AxiosInstance) {
  return {
    async list(query?: ListUniversesQuery): Promise<PaginatedResponse<UniverseResponse>> {
      const { data } = await http.get<PaginatedResponse<UniverseResponse>>('/universes', {
        ...(query !== undefined ? { params: query } : {}),
      });
      return data;
    },

    async getByIdOrSlug(idOrSlug: string): Promise<UniverseDetailResponse> {
      const { data } = await http.get<UniverseDetailResponse>(
        `/universes/${encodeURIComponent(idOrSlug)}`,
      );
      return data;
    },

    async create(payload: CreateUniverseInput): Promise<UniverseResponse> {
      const { data } = await http.post<UniverseResponse>('/universes', payload);
      return data;
    },

    async update(universeId: string, payload: UpdateUniversePayload): Promise<UniverseResponse> {
      const { data } = await http.patch<UniverseResponse>(
        `/universes/${encodeURIComponent(universeId)}`,
        payload,
      );
      return data;
    },

    async changeStatus(
      universeId: string,
      payload: ChangeUniverseStatusPayload,
    ): Promise<UniverseResponse> {
      const { data } = await http.patch<UniverseResponse>(
        `/universes/${encodeURIComponent(universeId)}/status`,
        payload,
      );
      return data;
    },

    async remove(universeId: string): Promise<void> {
      await http.delete(`/universes/${encodeURIComponent(universeId)}`);
    },
  };
}
