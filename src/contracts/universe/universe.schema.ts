import z from 'zod';
import {
  booleanQueryParamSchema,
  calendarTypeSchema,
  createPaginatedResponseSchema,
  paginationQuerySchema,
  slugSchema,
  universeKindSchema,
  universeStatusSchema,
  uuidSchema,
} from '../common';

const universeEditableFields = {
  name: z.string().trim().min(2).max(150),
  slug: slugSchema,
  description: z.string().trim().max(2000).nullable(),
  kind: universeKindSchema,
  baseStartYear: z.number().int().min(1850).max(2200),
  defaultCalendarType: calendarTypeSchema,
  isPublicRead: z.boolean(),
};

export const createUniverseSchema = z.object({
  name: universeEditableFields.name,
  slug: universeEditableFields.slug,
  description: universeEditableFields.description.optional(),
  kind: universeEditableFields.kind.default('FANTASY'),
  baseStartYear: universeEditableFields.baseStartYear.default(2026),
  defaultCalendarType: universeEditableFields.defaultCalendarType.default('SPLIT_YEAR'),
  isPublicRead: universeEditableFields.isPublicRead.default(true),
});

export const updateUniverseSchema = z.object(universeEditableFields).partial();

export const changeUniverseStatusSchema = z.object({
  status: universeStatusSchema,
});

export const listUniversesQuerySchema = paginationQuerySchema.extend({
  kind: universeKindSchema.optional(),
  status: universeStatusSchema.optional(),
  isPublicRead: booleanQueryParamSchema.optional(),
});

export const universeResponseSchema = z.object({
  id: uuidSchema,
  name: universeEditableFields.name,
  slug: universeEditableFields.slug,
  description: universeEditableFields.description,
  kind: universeEditableFields.kind,
  status: universeStatusSchema,
  schemaVersion: z.string().min(1),
  dataVersion: z.number().int().positive(),
  baseStartYear: universeEditableFields.baseStartYear,
  defaultCalendarType: universeEditableFields.defaultCalendarType,
  isPublicRead: universeEditableFields.isPublicRead,
  ownerId: uuidSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const universeCountsSchema = z.object({
  organizations: z.number().int().nonnegative(),
  stadiums: z.number().int().nonnegative(),
  clubs: z.number().int().nonnegative(),
});

export const universeDetailResponseSchema = universeResponseSchema.extend({
  counts: universeCountsSchema,
});

export const paginatedUniversesResponseSchema =
  createPaginatedResponseSchema(universeResponseSchema);

export type CreateUniverseInput = z.input<typeof createUniverseSchema>;
export type CreateUniversePayload = z.infer<typeof createUniverseSchema>;
export type UpdateUniversePayload = z.infer<typeof updateUniverseSchema>;
export type ChangeUniverseStatusPayload = z.infer<typeof changeUniverseStatusSchema>;
export type ListUniversesQuery = z.input<typeof listUniversesQuerySchema>;
export type ListUniversesParsedQuery = z.infer<typeof listUniversesQuerySchema>;
export type UniverseResponse = z.infer<typeof universeResponseSchema>;
export type UniverseCounts = z.infer<typeof universeCountsSchema>;
export type UniverseDetailResponse = z.infer<typeof universeDetailResponseSchema>;
