import { describe, expect, it } from 'vitest';
import { createFutAtlasClient } from '@client';
import { createMockAdapter } from './helpers.js';

const BASE_URL = 'https://api.futatlas.dev/api/v1/';
const UNIVERSE_ID = '550e8400-e29b-41d4-a716-446655440000';
const GEO_ID = '550e8400-e29b-41d4-a716-446655440010';
const ORG_ID = '550e8400-e29b-41d4-a716-446655440020';
const CLUB_ID = '550e8400-e29b-41d4-a716-446655440030';
const TEAM_ID = '550e8400-e29b-41d4-a716-446655440031';
const STADIUM_ID = '550e8400-e29b-41d4-a716-446655440040';

describe('FutAtlas SDK domain modules', () => {
  it('builds OAuth start URLs cleanly without duplicate slashes', () => {
    const { adapter } = createMockAdapter(() => ({ status: 200, data: {} }));
    const client = createFutAtlasClient({ baseURL: BASE_URL, adapter });

    expect(client.iam.getOAuthStartUrl('google')).toBe(
      'https://api.futatlas.dev/api/v1/auth/oauth/google',
    );
    expect(client.iam.getOAuthStartUrl('github')).toBe(
      'https://api.futatlas.dev/api/v1/auth/oauth/github',
    );
  });

  it('routes geo, governance, stadiums, clubs, and data-transfer calls to expected REST paths', async () => {
    const { adapter, requests } = createMockAdapter(() => ({
      status: 200,
      data: {},
    }));

    const client = createFutAtlasClient({ baseURL: BASE_URL, adapter });

    await client.geo.getUniverseTree(UNIVERSE_ID);
    await client.geo.upsertOverride(UNIVERSE_ID, GEO_ID, { overrideType: 'COUNTRY' });
    await client.governance.getTree(UNIVERSE_ID, { rootId: ORG_ID });
    await client.stadiums.list(UNIVERSE_ID, { minCapacity: 10000 });
    await client.stadiums.remove(UNIVERSE_ID, STADIUM_ID);
    await client.clubs.addTeam(UNIVERSE_ID, CLUB_ID, { category: 'RESERVE_B', baseRating: 64 });
    await client.clubs.removeTeam(UNIVERSE_ID, CLUB_ID, TEAM_ID);
    await client.dataTransfer.exportPack(UNIVERSE_ID, { scopeOrgSlug: 'auf' });

    expect(requests.map((req) => `${req.method} ${req.url}`)).toEqual([
      `GET /universes/${UNIVERSE_ID}/geo/tree`,
      `PUT /universes/${UNIVERSE_ID}/geo/overrides/${GEO_ID}`,
      `GET /universes/${UNIVERSE_ID}/organizations/tree`,
      `GET /universes/${UNIVERSE_ID}/stadiums`,
      `DELETE /universes/${UNIVERSE_ID}/stadiums/${STADIUM_ID}`,
      `POST /universes/${UNIVERSE_ID}/clubs/${CLUB_ID}/teams`,
      `DELETE /universes/${UNIVERSE_ID}/clubs/${CLUB_ID}/teams/${TEAM_ID}`,
      `GET /universes/${UNIVERSE_ID}/export`,
    ]);

    expect(requests[2]?.params).toEqual({ rootId: ORG_ID });
    expect(requests[3]?.params).toEqual({ minCapacity: 10000 });
    expect(requests[7]?.params).toEqual({ scopeOrgSlug: 'auf' });
  });
});
