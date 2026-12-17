import z from 'zod';

export const userRoleSchema = z.enum(['ADMIN', 'EDITOR', 'USER']);
export const authProviderSchema = z.enum(['LOCAL', 'GOOGLE', 'GITHUB']);
export const oauthProviderSchema = z.enum(['google', 'github']);

export const universeKindSchema = z.enum(['FANTASY', 'REAL', 'CUSTOM']);
export const universeStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
export const calendarTypeSchema = z.enum(['SPLIT_YEAR', 'CALENDAR_YEAR']);

export const geoLocationTypeSchema = z.enum([
  'PLANET',
  'CONTINENT',
  'SUBCONTINENT',
  'COUNTRY',
  'MACRO_REGION',
  'STATE',
  'CITY',
  'NEIGHBORHOOD',
]);

export const organizationLevelSchema = z.enum([
  'WORLD_BODY',
  'CONFEDERATION',
  'SUB_CONFEDERATION',
  'NATIONAL_ASSOCIATION',
  'LEAGUE_BODY',
  'REGIONAL_FEDERATION',
  'LOCAL_LEAGUE',
]);

export const clubTypeSchema = z.enum(['INDEPENDENT', 'FRANCHISE', 'ACADEMY']);
export const teamCategorySchema = z.enum(['MAIN', 'RESERVE_B', 'U23', 'U20', 'U17']);

export type UserRole = z.infer<typeof userRoleSchema>;
export type AuthProvider = z.infer<typeof authProviderSchema>;
export type OAuthProvider = z.infer<typeof oauthProviderSchema>;
export type UniverseKind = z.infer<typeof universeKindSchema>;
export type UniverseStatus = z.infer<typeof universeStatusSchema>;
export type CalendarType = z.infer<typeof calendarTypeSchema>;
export type GeoLocationType = z.infer<typeof geoLocationTypeSchema>;
export type OrganizationLevel = z.infer<typeof organizationLevelSchema>;
export type ClubType = z.infer<typeof clubTypeSchema>;
export type TeamCategory = z.infer<typeof teamCategorySchema>;
