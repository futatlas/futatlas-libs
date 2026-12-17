import { describe, expect, it } from 'vitest';
import {
  authTokensResponseSchema,
  listUsersQuerySchema,
  loginLocalSchema,
  registerLocalSchema,
  toggleUserActiveSchema,
  updateOwnProfileSchema,
  updateUserRoleSchema,
} from '../contracts/iam/index.js';

describe('IAM contracts', () => {
  it('normalizes email and applies default preferredLocale on register', () => {
    const parsed = registerLocalSchema.parse({
      email: '  Admin@FutAtlas.Dev ',
      displayName: '  FutAtlas Admin  ',
      password: 'strong-password-123',
    });

    expect(parsed).toEqual({
      email: 'admin@futatlas.dev',
      displayName: 'FutAtlas Admin',
      password: 'strong-password-123',
      preferredLocale: 'en',
    });
  });

  it('rejects weak passwords on register', () => {
    const result = registerLocalSchema.safeParse({
      email: 'user@futatlas.dev',
      displayName: 'Player',
      password: 'short',
    });

    expect(result.success).toBe(false);
  });

  it('validates login credentials and lowercases email', () => {
    const parsed = loginLocalSchema.parse({
      email: 'USER@FUTATLAS.DEV',
      password: 'secret',
    });

    expect(parsed.email).toBe('user@futatlas.dev');
  });

  it('allows partial profile updates without injecting default fields', () => {
    const parsed = updateOwnProfileSchema.parse({ preferredLocale: 'pt-BR' });

    expect(parsed).toEqual({ preferredLocale: 'pt-BR' });
  });

  it('validates role and status admin payloads', () => {
    expect(updateUserRoleSchema.safeParse({ role: 'EDITOR' }).success).toBe(true);
    expect(updateUserRoleSchema.safeParse({ role: 'SUPERADMIN' }).success).toBe(false);
    expect(toggleUserActiveSchema.safeParse({ isActive: false }).success).toBe(true);
  });

  it('parses user list filters accurately', () => {
    const parsed = listUsersQuerySchema.parse({
      page: '1',
      role: 'EDITOR',
      isActive: 'false',
    });

    expect(parsed.role).toBe('EDITOR');
    expect(parsed.isActive).toBe(false);
  });

  it('validates auth token response envelope', () => {
    const result = authTokensResponseSchema.safeParse({
      accessToken: 'eyJhbGciOiJIUzI1NiJ9.payload.sig',
      expiresInSeconds: 900,
      user: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'user@futatlas.dev',
        displayName: 'FutAtlas User',
        avatarUrl: null,
        role: 'USER',
        preferredLocale: 'en',
        isActive: true,
        createdAt: '2026-12-17T15:00:00.000Z',
      },
    });

    expect(result.success).toBe(true);
  });
});
