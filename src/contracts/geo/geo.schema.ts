import z from 'zod';
import {
  createPaginatedResponseSchema,
  geoLocationTypeSchema,
  paginationQuerySchema,
  slugSchema,
  uuidSchema,
} from '../common';

export const geoPathSchema = z
  .string()
  .min(2)
  .max(500)
  .regex(
    /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
    'Geo path must start with "/" and use lowercase slash-separated slugs',
  );

const geoEditableFields = {
  parentId: uuidSchema.nullable(),
  type: geoLocationTypeSchema,
  name: z.string().trim().min(1).max(150),
  nativeName: z.string().trim().min(1).max(150).nullable(),
  slug: slugSchema,
  code: z.string().trim().min(2).max(16).toUpperCase().nullable(),
  flagUrl: z.url().nullable(),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  altitudeM: z.number().int().min(-500).max(6000).nullable(),
};

export const createGeoLocationSchema = z.object({
  parentId: geoEditableFields.parentId.default(null),
  type: geoEditableFields.type,
  name: geoEditableFields.name,
  nativeName: geoEditableFields.nativeName.optional(),
  slug: geoEditableFields.slug,
  code: geoEditableFields.code.optional(),
  flagUrl: geoEditableFields.flagUrl.optional(),
  latitude: geoEditableFields.latitude.optional(),
  longitude: geoEditableFields.longitude.optional(),
  altitudeM: geoEditableFields.altitudeM.optional(),
});

export const updateGeoLocationSchema = z.object(geoEditableFields).partial();

export const upsertUniverseGeoOverrideSchema = z.object({
  overrideParentId: uuidSchema.nullable().optional(),
  overrideType: geoLocationTypeSchema.nullable().optional(),
  overrideName: z.string().trim().min(1).max(150).nullable().optional(),
  overrideCode: z.string().trim().min(2).max(16).toUpperCase().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const listGeoLocationsQuerySchema = paginationQuerySchema.extend({
  type: geoLocationTypeSchema.optional(),
  parentId: uuidSchema.optional(),
  pathPrefix: geoPathSchema.optional(),
});

export const geoLocationResponseSchema = z.object({
  id: uuidSchema,
  universeId: uuidSchema.nullable(),
  parentId: uuidSchema.nullable(),
  type: geoLocationTypeSchema,
  name: z.string(),
  nativeName: z.string().nullable(),
  slug: slugSchema,
  code: z.string().nullable(),
  path: geoPathSchema,
  depth: z.number().int().nonnegative(),
  flagUrl: z.url().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  altitudeM: z.number().int().nullable(),
  hasOverride: z.boolean().optional(),
});

export type GeoLocationResponse = z.infer<typeof geoLocationResponseSchema>;

export interface GeoLocationTreeNode extends GeoLocationResponse {
  children: GeoLocationTreeNode[];
}

export const geoLocationTreeNodeSchema: z.ZodType<GeoLocationTreeNode> =
  geoLocationResponseSchema.extend({
    children: z.lazy(() => z.array(geoLocationTreeNodeSchema)),
  });

export const geoLocationDetailResponseSchema = geoLocationResponseSchema.extend({
  ancestors: z.array(geoLocationResponseSchema),
  children: z.array(geoLocationResponseSchema),
});

export const universeGeoOverrideResponseSchema = z.object({
  id: uuidSchema,
  universeId: uuidSchema,
  geoLocationId: uuidSchema,
  overrideParentId: uuidSchema.nullable(),
  overrideType: geoLocationTypeSchema.nullable(),
  overrideName: z.string().nullable(),
  overrideCode: z.string().nullable(),
  isActive: z.boolean(),
});

export const paginatedGeoLocationsResponseSchema =
  createPaginatedResponseSchema(geoLocationResponseSchema);

export type CreateGeoLocationInput = z.input<typeof createGeoLocationSchema>;
export type CreateGeoLocationPayload = z.infer<typeof createGeoLocationSchema>;
export type UpdateGeoLocationPayload = z.infer<typeof updateGeoLocationSchema>;
export type UpsertUniverseGeoOverrideInput = z.input<typeof upsertUniverseGeoOverrideSchema>;
export type UpsertUniverseGeoOverridePayload = z.infer<typeof upsertUniverseGeoOverrideSchema>;
export type ListGeoLocationsQuery = z.input<typeof listGeoLocationsQuerySchema>;
export type ListGeoLocationsParsedQuery = z.infer<typeof listGeoLocationsQuerySchema>;
export type GeoLocationDetailResponse = z.infer<typeof geoLocationDetailResponseSchema>;
export type UniverseGeoOverrideResponse = z.infer<typeof universeGeoOverrideResponseSchema>;
