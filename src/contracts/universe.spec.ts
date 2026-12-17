import { describe, expect, it } from 'vitest';
import {
  changeUniverseStatusSchema,
  createUniverseSchema,
  listUniversesQuerySchema,
  universeDetailResponseSchema,
  updateUniverseSchema,
} from '../contracts/universe/index.js';

describe('Universe contracts', () => {
  it('applies domain defaults when creating a universe', () => {
    const parsed = createUniverseSchema.parse({
      name: 'CONAMERICA Unified Pyramid',
      slug: 'conamerica-v1',
    });

    expect(parsed).toEqual({
      name: 'CONAMERICA Unified Pyramid',
      slug: 'conamerica-v1',
      kind: 'FANTASY',
      baseStartYear: 2026,
      defaultCalendarType: 'SPLIT_YEAR',
      isPublicRead: true,
    });
  });

  it('does not inject creation defaults on partial updates', () => {
    const parsed = updateUniverseSchema.parse({
      name: 'CONAMERICA Revised',
    });

    expect(parsed).toEqual({
      name: 'CONAMERICA Revised',
    });
  });

  it('rejects out-of-range baseStartYear or invalid status transitions payload', () => {
    expect(
      createUniverseSchema.safeParse({
        name: 'Ancient League',
        slug: 'ancient-league',
        baseStartYear: 1700,
      }).success,
    ).toBe(false);

    expect(changeUniverseStatusSchema.safeParse({ status: 'PUBLISHED' }).success).toBe(true);
    expect(changeUniverseStatusSchema.safeParse({ status: 'DELETED' }).success).toBe(false);
  });

  it('parses universe list query filters', () => {
    const parsed = listUniversesQuerySchema.parse({
      kind: 'REAL',
      status: 'PUBLISHED',
      isPublicRead: 'true',
    });

    expect(parsed.kind).toBe('REAL');
    expect(parsed.status).toBe('PUBLISHED');
    expect(parsed.isPublicRead).toBe(true);
  });

  it('validates universe detail response with entity counts', () => {
    const result = universeDetailResponseSchema.safeParse({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'CONAMERICA',
      slug: 'conamerica-v1',
      description: 'Fantasy continental pyramid',
      kind: 'FANTASY',
      status: 'PUBLISHED',
      schemaVersion: '1.0.0',
      dataVersion: 1,
      baseStartYear: 2026,
      defaultCalendarType: 'SPLIT_YEAR',
      isPublicRead: true,
      ownerId: '550e8400-e29b-41d4-a716-446655440001',
      createdAt: '2026-12-17T15:00:00.000Z',
      updatedAt: '2026-12-17T15:00:00.000Z',
      counts: {
        organizations: 12,
        stadiums: 45,
        clubs: 60,
      },
    });

    expect(result.success).toBe(true);
  });
});
