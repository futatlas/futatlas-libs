import { z } from 'zod';
import {
  clubTypeSchema,
  createPaginatedResponseSchema,
  hexColorSchema,
  paginationQuerySchema,
  slugSchema,
  uuidSchema,
} from '../common/index.js';
import { geoLocationResponseSchema } from '../geo/index.js';
import { organizationPathSchema, organizationResponseSchema } from '../governance/index.js';
import { stadiumResponseSchema } from './stadiums.schema.js';
import {
  clubTeamResponseSchema,
  createClubTeamSchema,
  youthCategorySchema,
} from './teams.schema.js';

export const licensingProfileSchema = z.object({
  legalStructureVerified: z.boolean().default(false),
  financialGuaranteeVerified: z.boolean().default(false),
  stadiumStandardVerified: z.boolean().default(false),
  youthCategoriesActive: z.array(youthCategorySchema).default([]),
  administrativeRegularity: z.boolean().default(true),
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
  crestUrl: z.string().url().nullable(),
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
  licensingProfile: clubEditableFields.licensingProfile.optional(),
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

export const paginatedClubsResponseSchema = createPaginatedResponseSchema(clubResponseSchema);

export type LicensingProfile = z.infer<typeof licensingProfileSchema>;
export type CreateClubInput = z.input<typeof createClubSchema>;
export type CreateClubPayload = z.infer<typeof createClubSchema>;
export type UpdateClubPayload = z.infer<typeof updateClubSchema>;
export type ListClubsQuery = z.input<typeof listClubsQuerySchema>;
export type ListClubsParsedQuery = z.infer<typeof listClubsQuerySchema>;
export type ClubResponse = z.infer<typeof clubResponseSchema>;
export type ClubDetailResponse = z.infer<typeof clubDetailResponseSchema>;
