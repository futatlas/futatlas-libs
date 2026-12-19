import type { AxiosInstance } from 'axios';
import type {
  ClubDetailResponse,
  ClubResponse,
  ClubTeamResponse,
  CreateClubInput,
  CreateClubTeamInput,
  ListClubsQuery,
  PaginatedResponse,
  UpdateClubPayload,
  UpdateClubTeamPayload,
} from '@contracts';

export function createClubsClient(http: AxiosInstance) {
  return {
    async list(
      universeId: string,
      query?: ListClubsQuery,
    ): Promise<PaginatedResponse<ClubResponse>> {
      const { data } = await http.get<PaginatedResponse<ClubResponse>>(
        `/universes/${encodeURIComponent(universeId)}/clubs`,
        {
          ...(query !== undefined ? { params: query } : {}),
        },
      );
      return data;
    },

    async getByIdOrSlug(universeId: string, idOrSlug: string): Promise<ClubDetailResponse> {
      const { data } = await http.get<ClubDetailResponse>(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(idOrSlug)}`,
      );
      return data;
    },

    async create(universeId: string, payload: CreateClubInput): Promise<ClubDetailResponse> {
      const { data } = await http.post<ClubDetailResponse>(
        `/universes/${encodeURIComponent(universeId)}/clubs`,
        payload,
      );
      return data;
    },

    async update(
      universeId: string,
      clubId: string,
      payload: UpdateClubPayload,
    ): Promise<ClubResponse> {
      const { data } = await http.patch<ClubResponse>(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(clubId)}`,
        payload,
      );
      return data;
    },

    async remove(universeId: string, clubId: string): Promise<void> {
      await http.delete(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(clubId)}`,
      );
    },

    async addTeam(
      universeId: string,
      clubId: string,
      payload: CreateClubTeamInput,
    ): Promise<ClubTeamResponse> {
      const { data } = await http.post<ClubTeamResponse>(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(clubId)}/teams`,
        payload,
      );
      return data;
    },

    async updateTeam(
      universeId: string,
      clubId: string,
      teamId: string,
      payload: UpdateClubTeamPayload,
    ): Promise<ClubTeamResponse> {
      const { data } = await http.patch<ClubTeamResponse>(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(
          clubId,
        )}/teams/${encodeURIComponent(teamId)}`,
        payload,
      );
      return data;
    },

    async removeTeam(universeId: string, clubId: string, teamId: string): Promise<void> {
      await http.delete(
        `/universes/${encodeURIComponent(universeId)}/clubs/${encodeURIComponent(
          clubId,
        )}/teams/${encodeURIComponent(teamId)}`,
      );
    },
  };
}
