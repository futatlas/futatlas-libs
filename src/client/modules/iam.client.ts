import type { AxiosInstance } from 'axios';
import type {
  AuthTokensResponse,
  ListUsersQuery,
  LoginLocalPayload,
  OAuthProvider,
  PaginatedResponse,
  RefreshTokenRequest,
  RegisterLocalInput,
  ToggleUserActivePayload,
  UpdateOwnProfilePayload,
  UpdateUserRolePayload,
  UserProfile,
} from '@contracts';

export function createIamClient(http: AxiosInstance, baseURL: string) {
  const normalizedBaseUrl = baseURL.replace(/\/+$/, '');

  return {
    async register(payload: RegisterLocalInput): Promise<AuthTokensResponse> {
      const { data } = await http.post<AuthTokensResponse>('/auth/register', payload);
      return data;
    },

    async login(payload: LoginLocalPayload): Promise<AuthTokensResponse> {
      const { data } = await http.post<AuthTokensResponse>('/auth/login', payload);
      return data;
    },

    getOAuthStartUrl(provider: OAuthProvider): string {
      return `${normalizedBaseUrl}/auth/oauth/${encodeURIComponent(provider)}`;
    },

    async refresh(payload?: RefreshTokenRequest): Promise<AuthTokensResponse> {
      const { data } = await http.post<AuthTokensResponse>('/auth/refresh', payload ?? {});
      return data;
    },

    async logout(): Promise<void> {
      await http.post('/auth/logout');
    },

    async getMe(): Promise<UserProfile> {
      const { data } = await http.get<UserProfile>('/iam/me');
      return data;
    },

    async updateMe(payload: UpdateOwnProfilePayload): Promise<UserProfile> {
      const { data } = await http.patch<UserProfile>('/iam/me', payload);
      return data;
    },

    async listUsers(query?: ListUsersQuery): Promise<PaginatedResponse<UserProfile>> {
      const { data } = await http.get<PaginatedResponse<UserProfile>>('/iam/users', {
        ...(query !== undefined ? { params: query } : {}),
      });
      return data;
    },

    async updateUserRole(userId: string, payload: UpdateUserRolePayload): Promise<UserProfile> {
      const { data } = await http.patch<UserProfile>(
        `/iam/users/${encodeURIComponent(userId)}/role`,
        payload,
      );
      return data;
    },

    async toggleUserActive(userId: string, payload: ToggleUserActivePayload): Promise<UserProfile> {
      const { data } = await http.patch<UserProfile>(
        `/iam/users/${encodeURIComponent(userId)}/status`,
        payload,
      );
      return data;
    },
  };
}
