# ADR-0004: Environment config with fail-fast validation

- **Status:** Accepted
- **Date:** 2026-10-03

## Context

The service depends on several secrets and endpoints (Claude key, MongoDB URI, Redis, Qdrant, API key). A missing or malformed value otherwise surfaces later as a confusing runtime error.

## Decision

- All configuration comes from environment variables via `@nestjs/config`. Nothing is hardcoded; `.env` is gitignored and `.env.example` documents every variable.
- A typed config factory (`src/config/configuration.ts`) groups values into typed sections, read through an injected `ConfigService`.
- A **Joi schema** (`src/config/validation.ts`) validates the environment at startup. Required values (`API_KEY`, `MONGODB_URI`, `ANTHROPIC_API_KEY`) stop the app from booting if missing.

## Alternatives considered

- **Reading `process.env` directly (dotenv + a singleton).** Familiar but untyped and unvalidated.
- **Inline config in `app.module.ts`.** Fewer files, less clear at scale.

## Consequences

- Three places must stay in sync: the Joi schema, `.env.example`, and `configuration.ts`. A variable missing from the schema is not validated (this happened once with `ANTHROPIC_API_KEY` and was caught in testing).
