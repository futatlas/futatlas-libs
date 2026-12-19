import type { AxiosInstance } from 'axios';
import type {
  CreateStadiumInput,
  ListStadiumsQuery,
  PaginatedResponse,
  StadiumResponse,
  UpdateStadiumPayload,
} from '@contracts';

export function createStadiumsClient(http: AxiosInstance) {
  return {
    async list(
      universeId: string,
      query?: ListStadiumsQuery,
    ): Promise<PaginatedResponse<StadiumResponse>> {
      const { data } = await http.get<PaginatedResponse<StadiumResponse>>(
        `/universes/${encodeURIComponent(universeId)}/stadiums`,
        {
          ...(query !== undefined ? { params: query } : {}),
        },
      );
      return data;
    },

    async getById(universeId: string, stadiumId: string): Promise<StadiumResponse> {
      const { data } = await http.get<StadiumResponse>(
        `/universes/${encodeURIComponent(universeId)}/stadiums/${encodeURIComponent(stadiumId)}`,
      );
      return data;
    },

    async create(universeId: string, payload: CreateStadiumInput): Promise<StadiumResponse> {
      const { data } = await http.post<StadiumResponse>(
        `/universes/${encodeURIComponent(universeId)}/stadiums`,
        payload,
      );
      return data;
    },

    async update(
      universeId: string,
      stadiumId: string,
      payload: UpdateStadiumPayload,
    ): Promise<StadiumResponse> {
      const { data } = await http.patch<StadiumResponse>(
        `/universes/${encodeURIComponent(universeId)}/stadiums/${encodeURIComponent(stadiumId)}`,
        payload,
      );
      return data;
    },

    async remove(universeId: string, stadiumId: string): Promise<void> {
      await http.delete(
        `/universes/${encodeURIComponent(universeId)}/stadiums/${encodeURIComponent(stadiumId)}`,
      );
    },
  };
}
