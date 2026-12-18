import z from 'zod';
import {
  calendarTypeSchema,
  createPaginatedResponseSchema,
  organizationLevelSchema,
  paginationQuerySchema,
  slugSchema,
  uuidSchema,
} from '../common';

export const organizationPathSchema = z
  .string()
  .min(2)
  .max(500)
  .regex(
    /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
    'Organization path must start with "/" and use lowercase slash-separated slugs',
  );

const organizationEditableFields = {
  parentId: uuidSchema.nullable(),
  geoLocationId: uuidSchema,
  level: organizationLevelSchema,
  name: z.string().trim().min(2).max(180),
  shortName: z.string().trim().min(2).max(60),
  acronym: z.string().trim().min(2).max(20).toUpperCase().nullable(),
  slug: slugSchema,
  calendarType: calendarTypeSchema,
  logoUrl: z.url().nullable(),
};

export const createOrganizationSchema = z.object({
  parentId: organizationEditableFields.parentId.default(null),
  geoLocationId: organizationEditableFields.geoLocationId,
  level: organizationEditableFields.level,
  name: organizationEditableFields.name,
  shortName: organizationEditableFields.shortName,
  acronym: organizationEditableFields.acronym.optional(),
  slug: organizationEditableFields.slug,
  calendarType: organizationEditableFields.calendarType.default('SPLIT_YEAR'),
  logoUrl: organizationEditableFields.logoUrl.optional(),
});

export const updateOrganizationSchema = z.object(organizationEditableFields).partial();

export const listOrganizationsQuerySchema = paginationQuerySchema.extend({
  level: organizationLevelSchema.optional(),
  parentId: uuidSchema.optional(),
  pathPrefix: organizationPathSchema.optional(),
  geoLocationId: uuidSchema.optional(),
});

export const organizationTreeQuerySchema = z.object({
  rootId: uuidSchema.optional(),
});

export const organizationResponseSchema = z.object({
  id: uuidSchema,
  universeId: uuidSchema,
  parentId: uuidSchema.nullable(),
  geoLocationId: uuidSchema,
  level: organizationLevelSchema,
  name: z.string(),
  shortName: z.string(),
  acronym: z.string().nullable(),
  slug: slugSchema,
  path: organizationPathSchema,
  calendarType: calendarTypeSchema,
  logoUrl: z.url().nullable(),
});

export type OrganizationResponse = z.infer<typeof organizationResponseSchema>;

export interface OrganizationTreeNode extends OrganizationResponse {
  children: OrganizationTreeNode[];
}

export const organizationTreeNodeSchema: z.ZodType<OrganizationTreeNode> =
  organizationResponseSchema.extend({
    children: z.lazy(() => z.array(organizationTreeNodeSchema)),
  });

export const organizationDetailResponseSchema = organizationResponseSchema.extend({
  ancestors: z.array(organizationResponseSchema),
  children: z.array(organizationResponseSchema),
  clubsCount: z.number().int().nonnegative(),
});

export const paginatedOrganizationsResponseSchema = createPaginatedResponseSchema(
  organizationResponseSchema,
);

export type CreateOrganizationInput = z.input<typeof createOrganizationSchema>;
export type CreateOrganizationPayload = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationPayload = z.infer<typeof updateOrganizationSchema>;
export type ListOrganizationsQuery = z.input<typeof listOrganizationsQuerySchema>;
export type ListOrganizationsParsedQuery = z.infer<typeof listOrganizationsQuerySchema>;
export type OrganizationTreeQuery = z.infer<typeof organizationTreeQuerySchema>;
export type OrganizationDetailResponse = z.infer<typeof organizationDetailResponseSchema>;
