# ADR-0007: Asynchronous ingestion with BullMQ, worker in the API process

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

Processing a document (extract, chunk, embed, store) can take seconds to minutes. Doing it inside the upload request blocks the client and risks HTTP timeouts on large files.

## Decision

- Upload stores the file, creates a `pending` record, enqueues a job, and returns immediately.
- **BullMQ** on Redis (via `@nestjs/bullmq`, with `ioredis`) carries the jobs. A processor moves the document through `pending → processing → processed | failed`.
- Jobs retry up to 3 times with exponential backoff. Completed jobs are removed; failed jobs are kept for inspection.
- Job payloads carry only `documentId`; the worker reads fresh state from MongoDB.
- For v1, the worker runs **in the same process** as the API.
- Redis runs locally via docker-compose.

## Alternatives considered

- **Synchronous processing in the request.** Simplest; unacceptable latency and timeout risk.
- **Separate worker process/deployment now.** Production shape, but more infrastructure than v1 needs.

## Consequences

- Every write in the pipeline may run more than once because of retries, so writes must be idempotent (see ADR-0012).
- Ingestion load competes with API requests for CPU. Splitting the worker into its own deployment is planned for the Kubernetes phase.
- On failure the document always ends in a known state (`failed` with a reason), and the error is rethrown so BullMQ records it and retries.
