# ADR-0005: Local file storage behind a storage interface

- **Status:** Accepted
- **Date:** 2026-09-27 (decided), 2026-12-16 (implemented)

## Context

Uploaded raw files must be kept for processing. S3 matches production practice, but its free tier expires after 12 months and data transfer can bill unexpectedly; the project is meant to run at near-zero cost.

## Decision

Store raw files on the **local filesystem** for v1, behind an abstract `StorageService` (`save`, `read`, `delete`). `LocalStorageService` implements it and is bound in `StorageModule` with `{ provide: StorageService, useClass: LocalStorageService }`.

Storage keys are a random UUID plus the original extension, never the original filename. The original name is kept in the MongoDB record.

## Alternatives considered

- **AWS S3 now.** Production-like, but carries cost and billing risk.
- **MinIO (S3-compatible, self-hosted).** Free, but one more service to run for no v1 benefit.

## Consequences

- Moving to S3 means writing an `S3StorageService` and changing one binding; no other code changes.
- UUID keys avoid filename collisions and path traversal from malicious filenames.
- Local storage does not work across multiple replicas; S3 (or a shared volume) is required before horizontal scaling.
