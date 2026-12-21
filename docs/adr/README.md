# Architecture Decision Records

This folder records the significant design decisions behind the project: the context, what was decided, the alternatives considered, and the consequences. Each record is short and immutable once accepted. When a decision changes, a new ADR supersedes the old one, and the old one's status is updated to point to it.

Format: `NNNN-short-title.md`, numbered in the order decisions were made.

## Status values

- **Accepted**: decided and implemented.
- **Accepted (pending implementation)**: decided, not yet built.
- **Superseded by ADR-NNNN**: replaced by a later decision.

## Index

| ADR                                                    | Title                                                                | Status                            |
| ------------------------------------------------------ | -------------------------------------------------------------------- | --------------------------------- |
| [0001](0001-agentic-rag-with-tool-calling.md)          | Agentic RAG with tool-calling rather than a fixed retrieval pipeline | Accepted (pending implementation) |
| [0002](0002-single-llm-provider-claude.md)             | Single LLM provider (Claude) for the agent                           | Accepted (pending implementation) |
| [0003](0003-nestjs-typescript-and-repo-tooling.md)     | NestJS + TypeScript, and enforced repo tooling                       | Accepted                          |
| [0004](0004-config-with-fail-fast-validation.md)       | Environment config with fail-fast validation                         | Accepted                          |
| [0005](0005-local-file-storage-behind-interface.md)    | Local file storage behind a storage interface                        | Accepted                          |
| [0006](0006-mongodb-for-metadata-and-history.md)       | MongoDB for document metadata and chat history                       | Accepted                          |
| [0007](0007-async-ingestion-with-bullmq.md)            | Asynchronous ingestion with BullMQ, worker in the API process        | Accepted                          |
| [0008](0008-circular-module-dependency-forwardref.md)  | Resolve the Documents/Ingestion module cycle with forwardRef         | Accepted                          |
| [0009](0009-text-only-extraction-strategy-pattern.md)  | Text-only extraction using the strategy pattern                      | Accepted                          |
| [0010](0010-fixed-size-chunking-with-overlap.md)       | Fixed-size character chunking with overlap                           | Accepted                          |
| [0011](0011-in-process-embeddings-transformersjs.md)   | In-process embeddings with Transformers.js                           | Accepted                          |
| [0012](0012-qdrant-vector-store-idempotent-upserts.md) | Qdrant as vector store, with idempotent upserts                      | Accepted                          |
| [0013](0013-v1-api-and-answer-shape.md)                | v1 API and answer shape                                              | Accepted (pending implementation) |

## Adding an ADR

1. Copy the structure of an existing ADR into the next number.
2. Fill in Context, Decision, Alternatives considered, Consequences.
3. Add a row to the index above.
4. If it replaces an earlier decision, update that ADR's status to "Superseded by ADR-NNNN".
