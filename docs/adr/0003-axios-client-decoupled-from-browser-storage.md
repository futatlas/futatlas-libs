# ADR-0003: Axios SDK Decoupled from Browser Storage and Runtime Globals

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

`@futatlas/libs/client` will primarily run inside `futatlas-front` (React), but may also be used in Node.js scripts, CLI utilities, or automated tests. Hardcoding `localStorage`, `sessionStorage`, `window`, or `document` inside the SDK would couple authentication and locale state to a specific browser implementation.

## Decision

Design `createFutAtlasClient(config)` using dependency injection via async-capable callbacks (`getAccessToken`, `onRefreshToken`, `onUnauthorized`, `getLocale`) and an optional custom Axios `adapter`.

Centralize response error handling in `FutAtlasApiError` (parsed against `apiErrorSchema`) and deduplicate concurrent `401` token refreshes through a single in-flight promise queue. Enforce zero browser global access via ESLint `no-restricted-globals`.

## Alternatives Considered

- **Reading tokens directly from `localStorage` inside the SDK:** Less boilerplate for simple SPAs, but breaks SSR/Node usage, complicates unit tests, and locks in a single token storage strategy.
- **Native `fetch` wrapper without Axios:** Fewer dependencies, but requires hand-rolling request/response interceptors, timeout handling, and structured error wrapping.

## Consequences

- **Positive:** Fully environment-agnostic SDK; deterministic unit tests using an in-memory Axios adapter without extra mocking libraries; race-condition-safe `401` refresh flow.
- **Negative:** Consumers must wire token and locale callbacks once during application bootstrap.
