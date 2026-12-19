# @futatlas/libs

Shared **Zod contracts** and **typed HTTP SDK** for the [FutAtlas](https://github.com/futatlas) football simulation and interactive Wikia platform.

## Architecture

This package exposes two strictly isolated subpath entrypoints:

| Entrypoint                 | Purpose                                                                                                                 | Runtime Dependencies |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------- | :------------------- |
| `@futatlas/libs/contracts` | Zod validation schemas, domain enums, pagination/error envelopes, Data Pack v1 schemas, and inferred TypeScript types   | `zod`                |
| `@futatlas/libs/client`    | Environment-agnostic Axios SDK with token refresh queue, `Accept-Language` injection, and normalized `FutAtlasApiError` | `axios`, `zod`       |

Boundary enforcement is automated via ESLint (`src/contracts/**` cannot import `axios` or `@client`; `src/client/**` cannot reference browser globals).

## Installation

Configure your user-level `~/.npmrc` with a GitHub Personal Access Token having `read:packages`:

```ini
//[npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN](https://npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN)
```
