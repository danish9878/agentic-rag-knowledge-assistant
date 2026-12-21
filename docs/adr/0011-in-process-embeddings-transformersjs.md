# ADR-0011: In-process embeddings with Transformers.js

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Chunks and queries must be embedded with the same model. Claude does not provide embeddings. The project avoids a second paid API key, and the best free embedding models are Python libraries while the service is Node.

## Decision

- Run **`Xenova/all-MiniLM-L6-v2`** (384 dimensions) **in-process** via `@huggingface/transformers` (Transformers.js, ONNX runtime), with mean pooling and normalization.
- Embeddings sit behind an abstract `EmbeddingService` (`embed`, `embedOne`, `dimensions`), bound to `LocalEmbeddingService`.
- The model loads once at boot (`onModuleInit`); inputs are embedded in batches of 16.
- The service checks the output dimension against `EMBEDDING_DIMENSIONS` and fails on mismatch.
- Model weights are cached in `EMBEDDING_CACHE_DIR` (default `./.models`, gitignored).

## Alternatives considered

| Option                                             | Why not for v1                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| Python sidecar (sentence-transformers behind HTTP) | Second runtime, second image, inter-service calls; slower to build |
| Hosted API (Voyage AI, OpenAI, Cohere)             | Second paid key; document text leaves the network                  |

The hosted API is the recommended v2 path for most production deployments; Anthropic points to Voyage AI for embeddings.

## Consequences

- Embedding competes with the API process for CPU.
- Changing the model means a new Qdrant collection and re-ingesting every document (vectors from different models are not comparable).
- The default cache location inside `node_modules/@huggingface/transformers/.cache` triggered a restart loop under `nest start --watch` (the TypeScript watcher watches imported packages). The cache was moved to a project-level folder to fix it.
