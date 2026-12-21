# ADR-0006: MongoDB for document metadata and chat history

- **Status:** Accepted
- **Date:** 2026-09-27 (decided), 2026-12-16 (implemented)

## Context

The service needs to store document records (name, type, size, storage key, processing status) and, later, conversations and messages.

## Decision

Use **MongoDB Atlas (free M0 tier)** via Mongoose (`@nestjs/mongoose`). The document schema class is `DocumentRecord`, with a status enum (`pending`, `processing`, `processed`, `failed`) that is indexed, plus `chunkCount` and `failureReason`. Timestamps are automatic.

## Alternatives considered

- **PostgreSQL.** Equally suitable; MongoDB's flexible schema suits evolving document and conversation shapes, and the M0 tier is free with no time limit.

## Consequences

- The schema class is named `DocumentRecord`, not `Document`, to avoid collisions with Mongoose's and the DOM's `Document` types.
- Atlas network access is open (`0.0.0.0/0`) for development; production should restrict it.
