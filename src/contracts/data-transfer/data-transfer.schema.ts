import { z } from 'zod';
import { slugSchema, teamCategorySchema, uuidSchema } from '../common/index.js';
import { createClubSchema, createClubTeamSchema, createStadiumSchema } from '../clubs/index.js';
import {
  createGeoLocationSchema,
  geoPathSchema,
  upsertUniverseGeoOverrideSchema,
} from '../geo/index.js';
import { createOrganizationSchema } from '../governance/index.js';
import { createUniverseSchema } from '../universe/index.js';

export const dataPackFormatVersionSchema = z.literal('1.0.0');
export const dataPackTypeSchema = z.enum(['UNIVERSE_PACK', 'COUNTRY_PACK']);
export const dataPackImportModeSchema = z.enum(['UPSERT', 'INSERT_ONLY']);

export const dataPackManifestSchema = z.object({
  formatVersion: dataPackFormatVersionSchema,
  packType: dataPackTypeSchema,
  exportedAt: z.string().datetime(),
  targetUniverseSlug: slugSchema,
  scope: z
    .object({
      geoPath: geoPathSchema.optional(),
      organizationSlug: slugSchema.optional(),
    })
    .optional(),
});

export const dataPackUniverseSchema = createUniverseSchema.omit({
  isPublicRead: true,
});

export const dataPackGeoLocationSchema = createGeoLocationSchema.omit({ parentId: true }).extend({
  path: geoPathSchema,
  parentPath: geoPathSchema.nullable(),
  isUniverseCustom: z.boolean().default(false),
});

export const dataPackGeoOverrideSchema = upsertUniverseGeoOverrideSchema
  .omit({ overrideParentId: true })
  .extend({
    geoPath: geoPathSchema,
    overrideParentPath: geoPathSchema.nullable().optional(),
  });

export const dataPackOrganizationSchema = createOrganizationSchema
  .omit({ parentId: true, geoLocationId: true })
  .extend({
    parentSlug: slugSchema.nullable(),
    geoPath: geoPathSchema,
  });

export const dataPackStadiumSchema = createStadiumSchema.omit({ geoLocationId: true }).extend({
  geoPath: geoPathSchema,
});

export const dataPackTeamSchema = createClubTeamSchema.extend({
  category: teamCategorySchema,
});

export const dataPackClubSchema = createClubSchema
  .omit({
    geoLocationId: true,
    primaryOrganizationId: true,
    homeStadiumId: true,
    mainTeamRating: true,
    extraTeams: true,
  })
  .extend({
    geoPath: geoPathSchema,
    primaryOrganizationSlug: slugSchema,
    homeStadiumSlug: slugSchema.nullable().optional(),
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
  importedAt: z.string().datetime(),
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
