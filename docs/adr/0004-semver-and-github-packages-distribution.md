# ADR-0004: Semantic Versioning and GitHub Packages Distribution

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Because FutAtlas uses a 3-repository architecture (`futatlas-libs`, `futatlas-back`, `futatlas-front`), both downstream repositories need a reproducible, versioned way to consume `@futatlas/libs` locally and in CI without resorting to brittle relative file paths.

## Decision

Publish `@futatlas/libs` to GitHub Packages under the `@futatlas` organization scope following Semantic Versioning (SemVer):

- `0.x.y` during initial development phases (breaking contract changes increment minor version until `1.0.0`).
- Automated releases triggered strictly by Git tags (`v*.*.*`) via GitHub Actions, verified against `package.json#version` before publishing.
- Commit `.npmrc` with the `@futatlas` registry mapping only; keep personal authentication tokens exclusively in user-level `~/.npmrc` or CI `GITHUB_TOKEN`.

## Alternatives Considered

- **Public npm registry:** No auth token needed for consumers, but GitHub Packages keeps packages tightly integrated with the GitHub organization, workflows, and permissions model.
- **Git URL dependencies (`github:futatlas/futatlas-libs#tag`):** Avoids registry auth, but requires building on install and slows down CI caching.

## Consequences

- **Positive:** Immutable, auditable releases with prebuilt ESM/CJS artifacts and type declarations; safe independent upgrades across backend and frontend.
- **Negative:** Developers and CI workflows in downstream repositories must configure GitHub Packages authentication (`read:packages`).
