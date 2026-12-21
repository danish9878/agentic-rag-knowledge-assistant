# ADR-0003: NestJS + TypeScript, and enforced repo tooling

- **Status:** Accepted
- **Date:** 2026-09-27

## Context

The service needs clear module boundaries (documents, ingestion, embeddings, agent), dependency injection for swappable implementations, and a codebase that stays consistent as it grows.

## Decision

- **NestJS + TypeScript**, CommonJS modules, Jest for tests. Feature modules follow the module + controller + service pattern, with business logic in services.
- **oxlint + Prettier** for linting and formatting (oxlint ships with the current NestJS scaffold).
- **Husky + lint-staged** run lint and format on staged files at pre-commit.
- **commitlint** enforces Conventional Commits (`feat`, `fix`, `chore`, `docs`, ...) at commit-msg.

## Alternatives considered

- **Express without a framework.** Less structure; DI and module boundaries would be hand-rolled.
- **ESM + Vitest.** More modern, but CommonJS + Jest has fewer interop surprises across the libraries used here.
- **ESLint instead of oxlint.** Larger rule ecosystem; oxlint is faster and was already configured.

## Consequences

- Quality checks are enforced by the repo, not by memory.
- Some libraries are ESM-first; CommonJS occasionally needs import workarounds.
