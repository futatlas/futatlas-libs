import { describe, expect, it } from 'vitest';
import {
  createGeoLocationSchema,
  geoLocationTreeNodeSchema,
  geoPathSchema,
  listGeoLocationsQuerySchema,
  updateGeoLocationSchema,
  upsertUniverseGeoOverrideSchema,
} from '../../src/contracts/geo/index.js';

describe('Geo contracts', () => {
  it('validates materialized geo paths and rejects invalid formats', () => {
    expect(geoPathSchema.safeParse('/earth').success).toBe(true);
    expect(geoPathSchema.safeParse('/earth/south-america/uruguay/montevideo').success).toBe(true);
    expect(geoPathSchema.safeParse('earth/south-america').success).toBe(false);
    expect(geoPathSchema.safeParse('/earth/South-America').success).toBe(false);
    expect(geoPathSchema.safeParse('/earth/').success).toBe(false);
  });

  it('applies default null parentId and uppercases code on creation', () => {
    const parsed = createGeoLocationSchema.parse({
      type: 'COUNTRY',
      name: 'Uruguay',
      slug: 'uruguay',
      code: 'uru',
      altitudeM: 43,
    });

    expect(parsed).toEqual({
      parentId: null,
      type: 'COUNTRY',
      name: 'Uruguay',
      slug: 'uruguay',
      code: 'URU',
      altitudeM: 43,
    });
  });

  it('does not inject parentId null on partial updates', () => {
    const parsed = updateGeoLocationSchema.parse({
      name: 'Oriental Republic of Uruguay',
    });

    expect(parsed).toEqual({
      name: 'Oriental Republic of Uruguay',
    });
  });

  it('rejects out-of-bounds coordinates or altitude', () => {
    expect(
      createGeoLocationSchema.safeParse({
        type: 'CITY',
        name: 'Invalid City',
        slug: 'invalid-city',
        latitude: 95,
      }).success,
    ).toBe(false);

    expect(
      createGeoLocationSchema.safeParse({
        type: 'CITY',
        name: 'Space City',
        slug: 'space-city',
        altitudeM: 9000,
      }).success,
    ).toBe(false);
  });

  it('validates universe geo override payload', () => {
    const parsed = upsertUniverseGeoOverrideSchema.parse({
      overrideParentId: '550e8400-e29b-41d4-a716-446655440000',
      overrideType: 'COUNTRY',
      overrideName: 'Catalonia',
      overrideCode: 'cat',
    });

    expect(parsed).toEqual({
      overrideParentId: '550e8400-e29b-41d4-a716-446655440000',
      overrideType: 'COUNTRY',
      overrideName: 'Catalonia',
      overrideCode: 'CAT',
      isActive: true,
    });
  });

  it('parses list query filters and recursive geo tree nodes', () => {
    const query = listGeoLocationsQuerySchema.parse({
      type: 'STATE',
      pathPrefix: '/earth/south-america/uruguay',
      page: '2',
    });

    expect(query.type).toBe('STATE');
    expect(query.pathPrefix).toBe('/earth/south-america/uruguay');
    expect(query.page).toBe(2);

    const treeResult = geoLocationTreeNodeSchema.safeParse({
      id: '550e8400-e29b-41d4-a716-446655440001',
      universeId: null,
      parentId: null,
      type: 'CONTINENT',
      name: 'South America',
      nativeName: null,
      slug: 'south-america',
      code: 'SA',
      path: '/earth/south-america',
      depth: 1,
      flagUrl: null,
      latitude: null,
      longitude: null,
      altitudeM: null,
      hasOverride: false,
      children: [
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          universeId: null,
          parentId: '550e8400-e29b-41d4-a716-446655440001',
          type: 'COUNTRY',
          name: 'Uruguay',
          nativeName: 'Uruguay',
          slug: 'uruguay',
          code: 'URU',
          path: '/earth/south-america/uruguay',
          depth: 2,
          flagUrl: null,
          latitude: -32.5228,
          longitude: -55.7658,
          altitudeM: 43,
          hasOverride: false,
          children: [],
        },
      ],
    });

    expect(treeResult.success).toBe(true);
  });
});
