# ADR-0012: Qdrant as vector store, with idempotent upserts

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

Chunk embeddings must be stored and searched by similarity. Ingestion jobs can retry (ADR-0007), so the same document may be written more than once.

## Decision

- **Qdrant**, self-hosted via docker-compose, behind an abstract `VectorStoreService` bound to `QdrantVectorStoreService`.
- One collection (`QDRANT_COLLECTION`, default `document_chunks`), cosine distance, vector size equal to the embedding dimension, keyword payload index on `documentId`.
- The collection is created at boot if missing. If it exists with a different vector size, the app refuses to start.
- Each point's payload holds the chunk text, `documentId`, `originalName`, `chunkIndex`, and offsets, so a search returns everything needed for answers and sources in one call.
- **Point IDs are deterministic**: a UUID derived from a SHA-256 of `documentId:chunkIndex`. Before writing, the document's existing points are deleted.
- Upserts use `wait: true`, in batches of 100.

## Alternatives considered

- **Pinecone (hosted).** No infrastructure to run, but external and less to show for the Kubernetes phase.
- **pgvector / MongoDB vector search.** Fewer services, but less specialized search features.
- **Random point IDs.** Retries would create duplicate points and repeated search results.

## Consequences

- Retries overwrite rather than duplicate; reprocessing with different chunking leaves no stale points.
- Chunk text is duplicated between the payload and the source file; acceptable at this scale.
- `wait: true` guarantees a document marked `processed` is immediately searchable.
