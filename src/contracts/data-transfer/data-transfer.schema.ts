import z from 'zod';
import {
  calendarTypeSchema,
  clubTypeSchema,
  geoLocationTypeSchema,
  hexColorSchema,
  organizationLevelSchema,
  slugSchema,
  teamCategorySchema,
  universeKindSchema,
  uuidSchema,
} from '../common';
import { geoPathSchema } from '../geo';
import { licensingProfileSchema } from '../clubs';

export const dataPackFormatVersionSchema = z.literal('1.0.0');
export const dataPackTypeSchema = z.enum(['UNIVERSE_PACK', 'COUNTRY_PACK']);
export const dataPackImportModeSchema = z.enum(['UPSERT', 'INSERT_ONLY']);

export const dataPackManifestSchema = z.object({
  formatVersion: dataPackFormatVersionSchema,
  packType: dataPackTypeSchema,
  exportedAt: z.iso.datetime(),
  targetUniverseSlug: slugSchema,
  scope: z
    .object({
      geoPath: geoPathSchema.optional(),
      organizationSlug: slugSchema.optional(),
    })
    .optional(),
});

export const dataPackUniverseSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).nullable().optional(),
  kind: universeKindSchema.default('FANTASY'),
  baseStartYear: z.number().int().min(1850).max(2200).default(2026),
  defaultCalendarType: calendarTypeSchema.default('SPLIT_YEAR'),
});

export const dataPackGeoLocationSchema = z.object({
  path: geoPathSchema,
  parentPath: geoPathSchema.nullable(),
  type: geoLocationTypeSchema,
  name: z.string().trim().min(1).max(150),
  nativeName: z.string().trim().min(1).max(150).nullable().optional(),
  slug: slugSchema,
  code: z.string().trim().min(2).max(16).toUpperCase().optional(),
  flagUrl: z.url().nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  altitudeM: z.number().int().min(-500).max(6000).nullable().optional(),
  insUniverseCustom: z.boolean().default(false),
});

export const dataPackGeoOverrideSchema = z.object({
  geoPath: geoPathSchema,
  overrideParentPath: geoPathSchema.nullable().optional(),
  overrideType: geoLocationTypeSchema.nullable().optional(),
  overrideName: z.string().trim().min(1).max(150).nullable().optional(),
  overrideCode: z.string().trim().min(2).max(16).toUpperCase().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const dataPackOrganizationSchema = z.object({
  slug: slugSchema,
  parentSlug: slugSchema.nullable(),
  geoPath: geoPathSchema,
  level: organizationLevelSchema,
  name: z.string().trim().min(2).max(180),
  shortName: z.string().trim().min(2).max(60),
  acronym: z.string().trim().min(2).max(20).toUpperCase().nullable().optional(),
  calendarType: calendarTypeSchema.default('SPLIT_YEAR'),
  logoUrl: z.url().nullable().optional(),
});

export const dataPackStadiumSchema = z.object({
  slug: slugSchema,
  geoPath: geoPathSchema,
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().min(2).max(80).nullable().optional(),
  capacity: z.number().int().min(100).max(250000).default(1000),
  hasFloodlights: z.boolean().default(false),
  hasVarInfrastructure: z.boolean().default(false),
  licenseTier: z.number().int().min(1).max(5).default(1),
  openedYear: z.number().int().min(1850).max(2100).nullable().optional(),
});

export const dataPackTeamSchema = z.object({
  category: teamCategorySchema,
  customName: z.string().trim().min(2).max(160).nullable().optional(),
  baseRating: z.number().int().min(1).max(100).default(50),
  isActive: z.boolean().default(true),
});

export const dataPackClubSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(6).toUpperCase(),
  geoPath: geoPathSchema,
  primaryOrganizationSlug: slugSchema,
  homeStadiumSlug: slugSchema.nullable().optional(),
  clubType: clubTypeSchema.default('INDEPENDENT'),
  foundedYear: z.number().int().min(1850).max(2100).nullable().optional(),
  primaryColor: hexColorSchema.nullable().optional(),
  secondaryColor: hexColorSchema.nullable().optional(),
  crestUrl: z.url().nullable().optional(),
  baseReputation: z.number().int().min(1).max(100).default(50),
  licensingProfile: licensingProfileSchema.nullable().optional(),
  teams: z
    .array(dataPackTeamSchema)
    .min(1, 'Club must define at least a MAIN team')
    .superRefine((teams, ctx) => {
      const seen = new Set<string>();
      let hasMain = false;

      teams.forEach((team, index) => {
        if (team.category === 'MAIN') {
          hasMain = true;
        }
        if (seen.has(team.category)) {
          ctx.addIssue({
            code: 'custom',
            message: `Duplicate team category "${team.category}" in club teams`,
            path: [index, 'category'],
          });
        }
        seen.add(team.category);
      });

      if (!hasMain) {
        ctx.addIssue({
          code: 'custom',
          message: 'Club teams must include a MAIN category team',
        });
      }
    }),
});

export const dataPackV1Schema = z.object({
  manifest: dataPackManifestSchema,
  universe: dataPackUniverseSchema,
  geoLocations: z.array(dataPackGeoLocationSchema).default([]),
  geoOverrides: z.array(dataPackGeoOverrideSchema).default([]),
  organizations: z.array(dataPackOrganizationSchema).default([]),
  stadiums: z.array(dataPackStadiumSchema).default([]),
  clubs: z.array(dataPackClubSchema).default([]),
});

export const exportDataPackQuerySchema = z.object({
  scopeOrgSlug: slugSchema.optional(),
  scopeGeoPath: geoPathSchema.optional(),
});

export const validateDataPackRequestSchema = z.object({
  mode: dataPackImportModeSchema.default('UPSERT'),
  pack: dataPackV1Schema,
});

export const importDataPackRequestSchema = validateDataPackRequestSchema;

export const entityChangeSummarySchema = z.object({
  toCreate: z.number().int().nonnegative(),
  toUpdate: z.number().int().nonnegative(),
  unchanged: z.number().int().nonnegative(),
});

export const dataPackSummarySchema = z.object({
  geoLocations: entityChangeSummarySchema,
  geoOverrides: entityChangeSummarySchema,
  organizations: entityChangeSummarySchema,
  stadiums: entityChangeSummarySchema,
  clubs: entityChangeSummarySchema,
  teams: entityChangeSummarySchema,
});

export const dataPackReferenceEntityTypeSchema = z.enum([
  'GEO_LOCATION',
  'GEO_OVERRIDE',
  'ORGANIZATION',
  'STADIUM',
  'CLUB',
]);

export const dataPackBrokenReferenceSchema = z.object({
  entityType: dataPackReferenceEntityTypeSchema,
  entityKey: z.string().min(1),
  field: z.string().min(1),
  missingReference: z.string().min(1),
});

export const validateDataPackResponseSchema = z.object({
  valid: z.boolean(),
  summary: dataPackSummarySchema,
  brokenReferences: z.array(dataPackBrokenReferenceSchema),
});

export const importDataPackResponseSchema = z.object({
  universeId: uuidSchema,
  universeSlug: slugSchema,
  mode: dataPackImportModeSchema,
  importedAt: z.iso.datetime(),
  summary: dataPackSummarySchema,
});

export type DataPackType = z.infer<typeof dataPackTypeSchema>;
export type DataPackImportMode = z.infer<typeof dataPackImportModeSchema>;
export type DataPackManifest = z.infer<typeof dataPackManifestSchema>;
export type DataPackV1Input = z.input<typeof dataPackV1Schema>;
export type DataPackV1 = z.infer<typeof dataPackV1Schema>;
export type ExportDataPackQuery = z.infer<typeof exportDataPackQuerySchema>;
export type ValidateDataPackInput = z.input<typeof validateDataPackRequestSchema>;
export type ValidateDataPackPayload = z.infer<typeof validateDataPackRequestSchema>;
export type ImportDataPackInput = z.input<typeof importDataPackRequestSchema>;
export type ImportDataPackPayload = z.infer<typeof importDataPackRequestSchema>;
export type DataPackSummary = z.infer<typeof dataPackSummarySchema>;
export type DataPackBrokenReference = z.infer<typeof dataPackBrokenReferenceSchema>;
export type ValidateDataPackResponse = z.infer<typeof validateDataPackResponseSchema>;
export type ImportDataPackResponse = z.infer<typeof importDataPackResponseSchema>;
