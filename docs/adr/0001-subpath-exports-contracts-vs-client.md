# ADR-0001: Subpath Exports Separating `/contracts` and `/client`

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

`@futatlas/libs` serves two distinct consumers: `futatlas-back` (NestJS API) and `futatlas-front` (React/Vite web application). While both consumers share the exact same Zod validation schemas and inferred TypeScript types, the backend has no need for an HTTP client or Axios dependency.

## Decision

Expose two independent subpath entrypoints via `package.json#exports` and dual ESM/CJS builds via `tsup`:

- `@futatlas/libs/contracts`: Pure Zod schemas and inferred TypeScript types with zero HTTP dependencies.
- `@futatlas/libs/client`: Typed Axios SDK built on top of `/contracts`.

Enforce this boundary automatically through ESLint `no-restricted-imports` rules so `src/contracts/**` can never import `axios` or `@client`.

## Alternatives Considered

- **Single root entrypoint (`@futatlas/libs`):** Simpler configuration, but forces the backend to pull `axios` transitively and blurs architectural boundaries.
- **Two separate npm packages (`@futatlas/contracts` and `@futatlas/client`):** Cleaner package isolation, but doubles release coordination overhead for a solo-maintained multi-repo platform.

## Consequences

- **Positive:** Clean dependency graph on the backend; single versioned release cycle; dual ESM/CJS compatibility across NestJS and Vite.
- **Negative:** Requires maintaining explicit `exports` mappings and verifying bundled `.d.ts` output does not leak internal TypeScript path aliases (`@contracts`, `@client`).
