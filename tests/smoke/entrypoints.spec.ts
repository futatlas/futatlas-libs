import { describe, expect, it } from 'vitest';
import { CONTRACTS_SCHEMA_VERSION } from '../../src/contracts/index.js';
import { CLIENT_CONTRACTS_VERSION } from '../../src/client/index.js';

describe('Entrypoints smoke check', () => {
  it('aligns the exposed schema version between contracts and client', () => {
    expect(CONTRACTS_SCHEMA_VERSION).toBe('1.0.0');
    expect(CLIENT_CONTRACTS_VERSION).toBe(CONTRACTS_SCHEMA_VERSION);
  });
});
