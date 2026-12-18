import { describe, expect, it } from 'vitest';
import {
  createOrganizationSchema,
  listOrganizationsQuerySchema,
  organizationTreeNodeSchema,
  updateOrganizationSchema,
} from '../../src/contracts/governance/index.js';

describe('Governance contracts', () => {
  it('applies defaults and uppercases acronym on organization creation', () => {
    const parsed = createOrganizationSchema.parse({
      geoLocationId: '550e8400-e29b-41d4-a716-446655440010',
      level: 'NATIONAL_ASSOCIATION',
      name: 'Asociacion Uruguaya de Futbol',
      shortName: 'AUF',
      acronym: 'auf',
      slug: 'auf',
    });

    expect(parsed).toEqual({
      parentId: null,
      geoLocationId: '550e8400-e29b-41d4-a716-446655440010',
      level: 'NATIONAL_ASSOCIATION',
      name: 'Asociacion Uruguaya de Futbol',
      shortName: 'AUF',
      acronym: 'AUF',
      slug: 'auf',
      calendarType: 'SPLIT_YEAR',
    });
  });

  it('does not inject default parentId or calendarType on partial update', () => {
    const parsed = updateOrganizationSchema.parse({
      shortName: 'AUF Uruguay',
    });

    expect(parsed).toEqual({
      shortName: 'AUF Uruguay',
    });
  });

  it('validates list query filters and recursive organization tree nodes', () => {
    const query = listOrganizationsQuerySchema.parse({
      level: 'REGIONAL_FEDERATION',
      pathPrefix: '/fifa/conamerica/conferencia-sul',
    });

    expect(query.level).toBe('REGIONAL_FEDERATION');
    expect(query.pathPrefix).toBe('/fifa/conamerica/conferencia-sul');

    const treeResult = organizationTreeNodeSchema.safeParse({
      id: '550e8400-e29b-41d4-a716-446655440020',
      universeId: '550e8400-e29b-41d4-a716-446655440000',
      parentId: null,
      geoLocationId: '550e8400-e29b-41d4-a716-446655440010',
      level: 'CONFEDERATION',
      name: 'CONAMERICA',
      shortName: 'CONAMERICA',
      acronym: 'CONAM',
      slug: 'conamerica',
      path: '/conamerica',
      calendarType: 'SPLIT_YEAR',
      logoUrl: null,
      children: [
        {
          id: '550e8400-e29b-41d4-a716-446655440021',
          universeId: '550e8400-e29b-41d4-a716-446655440000',
          parentId: '550e8400-e29b-41d4-a716-446655440020',
          geoLocationId: '550e8400-e29b-41d4-a716-446655440011',
          level: 'NATIONAL_ASSOCIATION',
          name: 'Asociacion Uruguaya de Futbol',
          shortName: 'AUF',
          acronym: 'AUF',
          slug: 'auf',
          path: '/conamerica/auf',
          calendarType: 'SPLIT_YEAR',
          logoUrl: null,
          children: [],
        },
      ],
    });

    expect(treeResult.success).toBe(true);
  });
});
