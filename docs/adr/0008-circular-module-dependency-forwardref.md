# ADR-0008: Resolve the Documents/Ingestion module cycle with forwardRef

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

`IngestionModule` needs `DocumentsService` (the worker updates document status). `DocumentsModule` needs `IngestionService` (the upload controller enqueues a job). Importing each module into the other creates a circular dependency that NestJS cannot resolve at boot.

## Decision

Wrap both imports in `forwardRef(() => ...)`, the NestJS-documented resolution for a genuine two-way module need.

## Alternatives considered

- **Restructure to break the cycle**, for example moving enqueueing into a third orchestration module or emitting an event on upload. This removes the cycle but adds indirection for a single call, making the code harder to follow.

## Consequences

- The cycle is deliberate and documented here and in CLAUDE.md, so it is not "fixed" by accident.
- If more cross-module calls accumulate, revisit with an event-based design (upload emits `document.uploaded`, ingestion listens).
