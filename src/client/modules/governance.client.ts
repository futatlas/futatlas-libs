import type { AxiosInstance } from 'axios';
import type {
  CreateOrganizationInput,
  ListOrganizationsQuery,
  OrganizationDetailResponse,
  OrganizationResponse,
  OrganizationTreeNode,
  OrganizationTreeQuery,
  PaginatedResponse,
  UpdateOrganizationPayload,
} from '@contracts';

export function createGovernanceClient(http: AxiosInstance) {
  return {
    async list(
      universeId: string,
      query?: ListOrganizationsQuery,
    ): Promise<PaginatedResponse<OrganizationResponse>> {
      const { data } = await http.get<PaginatedResponse<OrganizationResponse>>(
        `/universes/${encodeURIComponent(universeId)}/organizations`,
        {
          ...(query !== undefined ? { params: query } : {}),
        },
      );
      return data;
    },

    async getTree(
      universeId: string,
      query?: OrganizationTreeQuery,
    ): Promise<OrganizationTreeNode[]> {
      const { data } = await http.get<OrganizationTreeNode[]>(
        `/universes/${encodeURIComponent(universeId)}/organizations/tree`,
        {
          ...(query !== undefined ? { params: query } : {}),
        },
      );
      return data;
    },

    async getByIdOrSlug(universeId: string, idOrSlug: string): Promise<OrganizationDetailResponse> {
      const { data } = await http.get<OrganizationDetailResponse>(
        `/universes/${encodeURIComponent(universeId)}/organizations/${encodeURIComponent(idOrSlug)}`,
      );
      return data;
    },

    async create(
      universeId: string,
      payload: CreateOrganizationInput,
    ): Promise<OrganizationResponse> {
      const { data } = await http.post<OrganizationResponse>(
        `/universes/${encodeURIComponent(universeId)}/organizations`,
        payload,
      );
      return data;
    },

    async update(
      universeId: string,
      organizationId: string,
      payload: UpdateOrganizationPayload,
    ): Promise<OrganizationResponse> {
      const { data } = await http.patch<OrganizationResponse>(
        `/universes/${encodeURIComponent(universeId)}/organizations/${encodeURIComponent(organizationId)}`,
        payload,
      );
      return data;
    },

    async remove(universeId: string, organizationId: string): Promise<void> {
      await http.delete(
        `/universes/${encodeURIComponent(universeId)}/organizations/${encodeURIComponent(organizationId)}`,
      );
    },
  };
}
