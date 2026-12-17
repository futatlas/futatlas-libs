import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  apiErrorSchema,
  booleanQueryParamSchema,
  createPaginatedResponseSchema,
  hexColorSchema,
  localeSchema,
  paginationQuerySchema,
  slugSchema,
  uuidSchema,
} from '../contracts/common/index.js';

describe('Common contracts', () => {
  describe('primitives', () => {
    it('validates valid UUIDs and rejects malformed strings', () => {
      expect(uuidSchema.safeParse('550e8400-e29b-41d4-a716-446655440000').success).toBe(true);
      expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
    });

    it('validates kebab-case slugs and rejects spaces or uppercase', () => {
      expect(slugSchema.safeParse('conamerica-v1').success).toBe(true);
      expect(slugSchema.safeParse('ConAmerica').success).toBe(false);
      expect(slugSchema.safeParse('con--america').success).toBe(false);
      expect(slugSchema.safeParse('a').success).toBe(false);
    });

    it('validates 6-digit hex colors', () => {
      expect(hexColorSchema.safeParse('#003399').success).toBe(true);
      expect(hexColorSchema.safeParse('#fff').success).toBe(false);
      expect(hexColorSchema.safeParse('003399').success).toBe(false);
    });

    it('accepts supported locales only', () => {
      expect(localeSchema.safeParse('en').success).toBe(true);
      expect(localeSchema.safeParse('pt-BR').success).toBe(true);
      expect(localeSchema.safeParse('es').success).toBe(true);
      expect(localeSchema.safeParse('fr').success).toBe(false);
    });

    it('parses boolean query params without coercing string "false" to true', () => {
      expect(booleanQueryParamSchema.parse('false')).toBe(false);
      expect(booleanQueryParamSchema.parse('true')).toBe(true);
      expect(booleanQueryParamSchema.parse(false)).toBe(false);
      expect(booleanQueryParamSchema.safeParse('yes').success).toBe(false);
    });
  });

  describe('pagination', () => {
    it('applies defaults and coerces numeric query params', () => {
      const parsed = paginationQuerySchema.parse({ page: '2', pageSize: '50' });

      expect(parsed).toEqual({
        page: 2,
        pageSize: 50,
        sortOrder: 'asc',
      });
    });

    it('rejects pageSize above 100 or non-positive page', () => {
      expect(paginationQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(paginationQuerySchema.safeParse({ pageSize: 101 }).success).toBe(false);
    });

    it('creates a typed paginated response schema', () => {
      const schema = createPaginatedResponseSchema(z.object({ id: z.string() }));
      const result = schema.safeParse({
        data: [{ id: '1' }],
        meta: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
      });

      expect(result.success).toBe(true);
    });
  });

  describe('apiErrorSchema', () => {
    it('validates a standard error payload with i18n params and field details', () => {
      const result = apiErrorSchema.safeParse({
        statusCode: 409,
        code: 'UNIVERSE_SLUG_ALREADY_EXISTS',
        message: 'A universe with this slug already exists.',
        params: { slug: 'conamerica-v1' },
        details: [{ field: 'slug', message: 'Slug already in use.' }],
        timestamp: '2026-12-17T15:00:00.000Z',
        path: '/api/v1/universes',
      });

      expect(result.success).toBe(true);
    });
  });
});
