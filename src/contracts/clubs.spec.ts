import { describe, expect, it } from 'vitest';
import {
  createClubSchema,
  createClubTeamSchema,
  createStadiumSchema,
  listStadiumsQuerySchema,
  updateClubSchema,
  updateStadiumSchema,
} from '../../src/contracts/clubs/index.js';

describe('Clubs contracts', () => {
  it('validates stadium creation with slug and defaults without leaking into update', () => {
    const created = createStadiumSchema.parse({
      geoLocationId: '550e8400-e29b-41d4-a716-446655440030',
      name: 'Estadio Centenario',
      slug: 'estadio-centenario',
      capacity: 60235,
      hasFloodlights: true,
      hasVarInfrastructure: true,
      licenseTier: 5,
    });

    expect(created.slug).toBe('estadio-centenario');
    expect(created.licenseTier).toBe(5);

    const updated = updateStadiumSchema.parse({ capacity: 62000 });
    expect(updated).toEqual({ capacity: 62000 });

    const query = listStadiumsQuerySchema.parse({ minCapacity: '15000', minLicenseTier: '3' });
    expect(query.minCapacity).toBe(15000);
    expect(query.minLicenseTier).toBe(3);
  });

  it('creates club with normalized code, defaults, and valid extra teams', () => {
    const parsed = createClubSchema.parse({
      geoLocationId: '550e8400-e29b-41d4-a716-446655440030',
      primaryOrganizationId: '550e8400-e29b-41d4-a716-446655440031',
      name: 'Club Nacional de Football',
      shortName: 'Nacional',
      code: 'nac',
      slug: 'club-nacional-de-football',
      primaryColor: '#003399',
      secondaryColor: '#FFFFFF',
      mainTeamRating: 82,
      extraTeams: [{ category: 'RESERVE_B', customName: 'Nacional B', baseRating: 66 }],
    });

    expect(parsed.code).toBe('NAC');
    expect(parsed.clubType).toBe('INDEPENDENT');
    expect(parsed.extraTeams).toHaveLength(1);
    expect(parsed.extraTeams[0]?.isActive).toBe(true);
  });

  it('rejects duplicate extra team categories or MAIN inside extraTeams', () => {
    const duplicateResult = createClubSchema.safeParse({
      geoLocationId: '550e8400-e29b-41d4-a716-446655440030',
      primaryOrganizationId: '550e8400-e29b-41d4-a716-446655440031',
      name: 'Club Atletico Penarol',
      shortName: 'Penarol',
      code: 'PEN',
      slug: 'club-atletico-penarol',
      extraTeams: [
        { category: 'U20', baseRating: 60 },
        { category: 'U20', baseRating: 58 },
      ],
    });

    expect(duplicateResult.success).toBe(false);

    const mainInExtraResult = createClubTeamSchema.safeParse({
      category: 'MAIN',
      baseRating: 70,
    });

    expect(mainInExtraResult.success).toBe(false);
  });

  it('rejects invalid hex colors and preserves partial club updates', () => {
    expect(
      createClubSchema.safeParse({
        geoLocationId: '550e8400-e29b-41d4-a716-446655440030',
        primaryOrganizationId: '550e8400-e29b-41d4-a716-446655440031',
        name: 'Invalid Color FC',
        shortName: 'ICFC',
        code: 'ICF',
        slug: 'invalid-color-fc',
        primaryColor: 'blue',
      }).success,
    ).toBe(false);

    const updated = updateClubSchema.parse({ baseReputation: 88 });
    expect(updated).toEqual({ baseReputation: 88 });
  });
});
