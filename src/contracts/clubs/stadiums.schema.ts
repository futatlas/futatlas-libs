import { z } from 'zod';
import {
  createPaginatedResponseSchema,
  paginationQuerySchema,
  slugSchema,
  uuidSchema,
} from '../common/index.js';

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

export const paginatedStadiumsResponseSchema = createPaginatedResponseSchema(stadiumResponseSchema);

export type CreateStadiumInput = z.input<typeof createStadiumSchema>;
export type CreateStadiumPayload = z.infer<typeof createStadiumSchema>;
export type UpdateStadiumPayload = z.infer<typeof updateStadiumSchema>;
export type ListStadiumsQuery = z.input<typeof listStadiumsQuerySchema>;
export type ListStadiumsParsedQuery = z.infer<typeof listStadiumsQuerySchema>;
export type StadiumResponse = z.infer<typeof stadiumResponseSchema>;
