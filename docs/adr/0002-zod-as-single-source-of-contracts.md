# ADR-0002: Zod as the Single Source of Truth for Contracts

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Across a multi-repository architecture (`futatlas-libs`, `futatlas-back`, `futatlas-front`), drifting DTO definitions between backend validation, frontend forms, and Data Pack import/export files is a common source of subtle runtime bugs.

## Decision

Define all request payloads, query filters, response envelopes, error structures, and `.futatlas.json` Data Pack v1 schemas using Zod in `@futatlas/libs/contracts`, deriving all TypeScript types via `z.input` and `z.infer`.

Key schema conventions:

- Keep editable base field maps free of `.default()` so `PATCH` update schemas (`.partial()`) never overwrite omitted fields with creation defaults.
- Compose Data Pack schemas from domain creation schemas via `.omit()` and `.extend()` to keep validation rules synchronized.

## Alternatives Considered

- **`class-validator` + `class-transformer`:** Idiomatic in NestJS, but ties DTOs to TypeScript decorators and runtime reflection, making reuse in React Hook Form awkward.
- **OpenAPI-first code generation:** Strong cross-language support, but adds codegen build steps and friction during rapid domain iteration.

## Consequences

- **Positive:** One runtime validator shared by NestJS pipes, React Hook Form (`zodResolver`), and Data Pack validation; zero type drift between client and server.
- **Negative:** Requires bridging Zod schemas with NestJS OpenAPI generation in `futatlas-back`.
