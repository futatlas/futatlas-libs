import z from 'zod';
import {
  clubTypeSchema,
  createPaginatedResponseSchema,
  hexColorSchema,
  paginationQuerySchema,
  slugSchema,
  teamCategorySchema,
  uuidSchema,
} from '../common';
import { organizationPathSchema, organizationResponseSchema } from '../governance';
import { geoLocationResponseSchema } from '../geo';

export const youthCategorySchema = z.enum(['U20', 'U17']);
export const extraTeamCategorySchema = teamCategorySchema.exclude(['MAIN']);

export const licensingProfileSchema = z.object({
  legalStructureVerified: z.boolean().default(false),
  financialGuaranteeVerified: z.boolean().default(false),
  stadiumStandardVerified: z.boolean().default(false),
  youthCategoriesActive: z.array(youthCategorySchema).default([]),
  administrativeRegularity: z.boolean().default(true),
});

const stadiumEditableFields = {
  geoLocationId: uuidSchema,
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().min(2).max(80).nullable(),
  slug: slugSchema,
  capacity: z.number().int().min(100).max(250000),
  hasFloodlights: z.boolean(),
  hasVarInfrastructure: z.boolean(),
  licenseTier: z.number().int().min(1).max(5),
  openedYear: z.number().int().min(1850).max(2100).nullable(),
};

export const createStadiumSchema = z.object({
  geoLocationId: stadiumEditableFields.geoLocationId,
  name: stadiumEditableFields.name,
  shortName: stadiumEditableFields.shortName.optional(),
  slug: stadiumEditableFields.slug,
  capacity: stadiumEditableFields.capacity.default(1000),
  hasFloodlights: stadiumEditableFields.hasFloodlights.default(false),
  hasVarInfrastructure: stadiumEditableFields.hasVarInfrastructure.default(false),
  licenseTier: stadiumEditableFields.licenseTier.default(1),
  openedYear: stadiumEditableFields.openedYear.optional(),
});

export const updateStadiumSchema = z.object(stadiumEditableFields).partial();

export const listStadiumsQuerySchema = paginationQuerySchema.extend({
  geoLocationId: uuidSchema.optional(),
  minCapacity: z.coerce.number().int().min(0).optional(),
  minLicenseTier: z.coerce.number().int().min(1).max(5).optional(),
});

export const stadiumResponseSchema = z.object({
  id: uuidSchema,
  universeId: uuidSchema,
  geoLocationId: uuidSchema,
  name: z.string(),
  shortName: z.string().nullable(),
  slug: slugSchema,
  capacity: z.number().int(),
  hasFloodlights: z.boolean(),
  hasVarInfrastructure: z.boolean(),
  licenseTier: z.number().int(),
  openedYear: z.number().int().nullable(),
});

const teamEditableFields = {
  customName: z.string().trim().min(2).max(160).nullable(),
  baseRating: z.number().int().min(1).max(100),
  isActive: z.boolean(),
};

export const createClubTeamSchema = z.object({
  category: extraTeamCategorySchema,
  customName: teamEditableFields.customName.optional(),
  baseRating: teamEditableFields.baseRating.default(50),
  isActive: teamEditableFields.isActive.default(true),
});

export const updateClubTeamSchema = z.object(teamEditableFields).partial();

export const clubTeamResponseSchema = z.object({
  id: uuidSchema,
  clubId: uuidSchema,
  category: teamCategorySchema,
  customName: z.string().nullable(),
  baseRating: z.number().int(),
  isActive: z.boolean(),
});

const clubEditableFields = {
  geoLocationId: uuidSchema,
  primaryOrganizationId: uuidSchema,
  homeStadiumId: uuidSchema.nullable(),
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(6).toUpperCase(),
  slug: slugSchema,
  clubType: clubTypeSchema,
  foundedYear: z.number().int().min(1850).max(2100).nullable(),
  primaryColor: hexColorSchema.nullable(),
  secondaryColor: hexColorSchema.nullable(),
  crestUrl: z.url().nullable(),
  baseReputation: z.number().int().min(1).max(100),
  licensingProfile: licensingProfileSchema.nullable(),
  isActive: z.boolean(),
};

export const createClubSchema = z.object({
  geoLocationId: clubEditableFields.geoLocationId,
  primaryOrganizationId: clubEditableFields.primaryOrganizationId,
  homeStadiumId: clubEditableFields.homeStadiumId.optional(),
  name: clubEditableFields.name,
  shortName: clubEditableFields.shortName,
  code: clubEditableFields.code,
  slug: clubEditableFields.slug,
  clubType: clubEditableFields.clubType.default('INDEPENDENT'),
  foundedYear: clubEditableFields.foundedYear.optional(),
  primaryColor: clubEditableFields.primaryColor.optional(),
  secondaryColor: clubEditableFields.secondaryColor.optional(),
  crestUrl: clubEditableFields.crestUrl.optional(),
  baseReputation: clubEditableFields.baseReputation.default(50),
  licensingProfile: licensingProfileSchema.optional(),
  mainTeamRating: z.number().int().min(1).max(100).default(50),
  extraTeams: z
    .array(createClubTeamSchema)
    .default([])
    .superRefine((teams, ctx) => {
      const seen = new Set<string>();
      teams.forEach((team, index) => {
        if (seen.has(team.category)) {
          ctx.addIssue({
            code: 'custom',
            message: `Duplicate team category "${team.category}" in extraTeams`,
            path: [index, 'category'],
          });
        }
        seen.add(team.category);
      });
    }),
});

export const updateClubSchema = z.object(clubEditableFields).partial();

export const listClubsQuerySchema = paginationQuerySchema.extend({
  organizationId: uuidSchema.optional(),
  organizationPathPrefix: organizationPathSchema.optional(),
  geoLocationId: uuidSchema.optional(),
  clubType: clubTypeSchema.optional(),
});

export const clubResponseSchema = z.object({
  id: uuidSchema,
  universeId: uuidSchema,
  geoLocationId: uuidSchema,
  primaryOrganizationId: uuidSchema,
  homeStadiumId: uuidSchema.nullable(),
  name: z.string(),
  shortName: z.string(),
  code: z.string(),
  slug: slugSchema,
  clubType: clubTypeSchema,
  foundedYear: z.number().int().nullable(),
  primaryColor: hexColorSchema.nullable(),
  secondaryColor: hexColorSchema.nullable(),
  crestUrl: z.string().url().nullable(),
  baseReputation: z.number().int(),
  licensingProfile: licensingProfileSchema.nullable(),
  isActive: z.boolean(),
});

export const clubDetailResponseSchema = clubResponseSchema.extend({
  teams: z.array(clubTeamResponseSchema),
  homeStadium: stadiumResponseSchema.nullable(),
  primaryOrganization: organizationResponseSchema,
  geoLocation: geoLocationResponseSchema,
});

export const paginatedStadiumsResponseSchema = createPaginatedResponseSchema(stadiumResponseSchema);
export const paginatedClubsResponseSchema = createPaginatedResponseSchema(clubResponseSchema);

export type LicensingProfile = z.infer<typeof licensingProfileSchema>;
export type CreateStadiumInput = z.input<typeof createStadiumSchema>;
export type CreateStadiumPayload = z.infer<typeof createStadiumSchema>;
export type UpdateStadiumPayload = z.infer<typeof updateStadiumSchema>;
export type ListStadiumsQuery = z.input<typeof listStadiumsQuerySchema>;
export type ListStadiumsParsedQuery = z.infer<typeof listStadiumsQuerySchema>;
export type StadiumResponse = z.infer<typeof stadiumResponseSchema>;
export type CreateClubTeamInput = z.input<typeof createClubTeamSchema>;
export type CreateClubTeamPayload = z.infer<typeof createClubTeamSchema>;
export type UpdateClubTeamPayload = z.infer<typeof updateClubTeamSchema>;
export type ClubTeamResponse = z.infer<typeof clubTeamResponseSchema>;
export type CreateClubInput = z.input<typeof createClubSchema>;
export type CreateClubPayload = z.infer<typeof createClubSchema>;
export type UpdateClubPayload = z.infer<typeof updateClubSchema>;
export type ListClubsQuery = z.input<typeof listClubsQuerySchema>;
export type ListClubsParsedQuery = z.infer<typeof listClubsQuerySchema>;
export type ClubResponse = z.infer<typeof clubResponseSchema>;
export type ClubDetailResponse = z.infer<typeof clubDetailResponseSchema>;
