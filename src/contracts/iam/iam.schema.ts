import z from 'zod';
import {
  booleanQueryParamSchema,
  createPaginatedResponseSchema,
  localeSchema,
  paginationQuerySchema,
  userRoleSchema,
  uuidSchema,
} from '../common';

const normalizedEmailSchema = z.string().trim().toLowerCase().email().max(255);

export const registerLocalSchema = z.object({
  email: normalizedEmailSchema,
  displayName: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(72),
  preferredLocale: localeSchema.default('en'),
});

export const loginLocalSchema = z.object({
  email: normalizedEmailSchema,
  password: z.string().min(1),
});

export const refreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const userProfileSchema = z.object({
  id: uuidSchema,
  email: z.email(),
  displayName: z.string(),
  avatarUrl: z.url().nullable(),
  role: userRoleSchema,
  preferredLocale: localeSchema,
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const authTokensResponseSchema = z.object({
  accessToken: z.string().min(1),
  expiresInSeconds: z.number().int().positive(),
  user: userProfileSchema,
});

export const updateOwnProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  avatarUrl: z.string().url().nullable().optional(),
  preferredLocale: localeSchema.optional(),
});

export const updateUserRoleSchema = z.object({
  role: userRoleSchema,
});

export const toggleUserActiveSchema = z.object({
  isActive: z.boolean(),
});

export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: userRoleSchema.optional(),
  isActive: booleanQueryParamSchema.optional(),
});

export const paginatedUsersResponseSchema = createPaginatedResponseSchema(userProfileSchema);

export type RegisterLocalInput = z.input<typeof registerLocalSchema>;
export type RegisterLocalPayload = z.infer<typeof registerLocalSchema>;
export type LoginLocalPayload = z.infer<typeof loginLocalSchema>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
export type AuthTokensResponse = z.infer<typeof authTokensResponseSchema>;
export type UpdateOwnProfilePayload = z.infer<typeof updateOwnProfileSchema>;
export type UpdateUserRolePayload = z.infer<typeof updateUserRoleSchema>;
export type ToggleUserActivePayload = z.infer<typeof toggleUserActiveSchema>;
export type ListUsersQuery = z.input<typeof listUsersQuerySchema>;
export type ListUsersParsedQuery = z.infer<typeof listUsersQuerySchema>;
