import { describe, expect, it } from 'vitest';
import {
  dataPackV1Schema,
  importDataPackRequestSchema,
  validateDataPackResponseSchema,
} from '../../src/contracts/data-transfer/index.js';

const validUruguayCountryPack = {
  manifest: {
    formatVersion: '1.0.0' as const,
    packType: 'COUNTRY_PACK' as const,
    exportedAt: '2026-12-18T18:00:00.000Z',
    targetUniverseSlug: 'conamerica-v1',
    scope: {
      geoPath: '/earth/south-america/uruguay',
      organizationSlug: 'auf',
    },
  },
  universe: {
    slug: 'conamerica-v1',
    name: 'CONAMERICA Unified Pyramid',
    kind: 'FANTASY' as const,
    baseStartYear: 2026,
    defaultCalendarType: 'SPLIT_YEAR' as const,
  },
  geoLocations: [
    {
      path: '/earth/south-america/uruguay',
      parentPath: '/earth/south-america',
      type: 'COUNTRY' as const,
      name: 'Uruguay',
      slug: 'uruguay',
      code: 'URU',
      isUniverseCustom: false,
    },
    {
      path: '/earth/south-america/uruguay/montevideo',
      parentPath: '/earth/south-america/uruguay',
      type: 'STATE' as const,
      name: 'Montevideo',
      slug: 'montevideo',
      code: 'MO',
      isUniverseCustom: false,
    },
  ],
  geoOverrides: [],
  organizations: [
    {
      slug: 'auf',
      parentSlug: 'conferencia-sul',
      geoPath: '/earth/south-america/uruguay',
      level: 'NATIONAL_ASSOCIATION' as const,
      name: 'Asociacion Uruguaya de Futbol',
      shortName: 'AUF',
      acronym: 'AUF',
      calendarType: 'SPLIT_YEAR' as const,
    },
  ],
  stadiums: [
    {
      slug: 'estadio-centenario',
      geoPath: '/earth/south-america/uruguay/montevideo',
      name: 'Estadio Centenario',
      capacity: 60235,
      hasFloodlights: true,
      hasVarInfrastructure: true,
      licenseTier: 5,
    },
  ],
  clubs: [
    {
      slug: 'club-nacional-de-football',
      name: 'Club Nacional de Football',
      shortName: 'Nacional',
      code: 'NAC',
      geoPath: '/earth/south-america/uruguay/montevideo',
      primaryOrganizationSlug: 'auf',
      homeStadiumSlug: 'estadio-centenario',
      clubType: 'INDEPENDENT' as const,
      primaryColor: '#003399',
      secondaryColor: '#FFFFFF',
      baseReputation: 84,
      teams: [{ category: 'MAIN' as const, baseRating: 82, isActive: true }],
    },
  ],
};

describe('Data Transfer v1 contracts', () => {
  it('validates a complete Uruguay Country Pack (.futatlas.json v1.0.0)', () => {
    const result = dataPackV1Schema.safeParse(validUruguayCountryPack);
    expect(result.success).toBe(true);
  });

  it('rejects unsupported pack format versions', () => {
    const result = dataPackV1Schema.safeParse({
      ...validUruguayCountryPack,
      manifest: {
        ...validUruguayCountryPack.manifest,
        formatVersion: '2.0.0',
      },
    });

    expect(result.success).toBe(false);
  });

  it('rejects clubs missing a MAIN team or containing duplicate team categories', () => {
    const missingMain = dataPackV1Schema.safeParse({
      ...validUruguayCountryPack,
      clubs: [
        {
          ...validUruguayCountryPack.clubs[0],
          teams: [{ category: 'RESERVE_B', baseRating: 60, isActive: true }],
        },
      ],
    });

    expect(missingMain.success).toBe(false);

    const duplicateCategories = dataPackV1Schema.safeParse({
      ...validUruguayCountryPack,
      clubs: [
        {
          ...validUruguayCountryPack.clubs[0],
          teams: [
            { category: 'MAIN', baseRating: 82, isActive: true },
            { category: 'MAIN', baseRating: 80, isActive: true },
          ],
        },
      ],
    });

    expect(duplicateCategories.success).toBe(false);
  });

  it('validates import request and validation preview response', () => {
    const importRequest = importDataPackRequestSchema.parse({
      pack: validUruguayCountryPack,
    });

    expect(importRequest.mode).toBe('UPSERT');

    const previewResponse = validateDataPackResponseSchema.safeParse({
      valid: false,
      summary: {
        geoLocations: { toCreate: 2, toUpdate: 0, unchanged: 0 },
        geoOverrides: { toCreate: 0, toUpdate: 0, unchanged: 0 },
        organizations: { toCreate: 1, toUpdate: 0, unchanged: 0 },
        stadiums: { toCreate: 1, toUpdate: 0, unchanged: 0 },
        clubs: { toCreate: 1, toUpdate: 0, unchanged: 0 },
        teams: { toCreate: 1, toUpdate: 0, unchanged: 0 },
      },
      brokenReferences: [
        {
          entityType: 'ORGANIZATION',
          entityKey: 'auf',
          field: 'parentSlug',
          missingReference: 'conferencia-sul',
        },
      ],
    });

    expect(previewResponse.success).toBe(true);
  });
});
