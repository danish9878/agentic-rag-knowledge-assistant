# Agentic RAG Knowledge Assistant

A backend service for chatting with your own documents. Upload a corpus of documents, then ask questions in natural language and get accurate answers grounded strictly in those documents, each with a sources list. When the documents don't support an answer, it says so rather than making one up.

Built to demonstrate production-grade **agentic RAG**: a Claude-powered agent decides _whether_ to search the knowledge base, _how many times_, and _whether it has enough context_ before answering, via tool-calling, rather than blindly retrieving on every question.

## Why this exists

Attaching a few files to a chat works fine at small scale. It breaks down when the corpus exceeds the context window, must persist across sessions, serve many users, or needs controlled, cited, cost-efficient answers. That is the problem RAG infrastructure solves, and this project implements it end to end.

## What it does

- Ingests documents asynchronously (upload returns immediately; processing happens in the background)
- Extracts, chunks, and embeds document text into a vector store
- Answers questions via an agent that retrieves relevant chunks and composes a grounded response
- Returns a sources list with every answer, and refuses when retrieval doesn't support one
- Maintains conversation history for natural follow-up questions

## Architecture

Three logical flows: ingestion (async), retrieval + agent (real-time), and the chat/API layer.

```mermaid
flowchart TD
    subgraph Ingestion["Ingestion (async)"]
        U[Upload document] --> V[Validate + store raw file]
        V --> Q[Enqueue job - BullMQ/Redis]
        Q --> W[Worker: extract text]
        W --> C[Chunk with overlap + metadata]
        C --> E[Embed each chunk]
        E --> QD[(Qdrant - vectors)]
        V --> M[(MongoDB - doc status)]
    end

    subgraph Retrieval["Retrieval + Agent (real-time)"]
        QN[Question] --> EM[Embed question]
        EM --> AG{Claude agent}
        AG -->|search_documents tool| SR[Vector search top-k + threshold]
        SR --> QD
        SR --> AG
        AG -->|grounded answer + sources| ANS[Answer]
        AG -->|no relevant context| REF[Refuse: not found]
    end

    subgraph API["Chat / API (NestJS)"]
        QN
        ANS --> H[(MongoDB - chat history)]
    end
```

Text description of the flows:

**Ingestion (async).** A document is uploaded to the API, validated, and its raw file stored locally (behind a storage interface, so S3 is a drop-in swap later). A job is enqueued on Redis via BullMQ and the API returns immediately with a document ID. A worker extracts the text (digital documents only in v1, no OCR), splits it into overlapping chunks that carry source and position metadata, embeds each chunk with a local open-source model, and upserts the vectors into Qdrant. Document status is tracked in MongoDB.

**Retrieval + agent (real-time).** A question is embedded with the same model used at ingestion. A Claude agent decides whether to search, calls a `search_documents` tool against Qdrant (top-k with a similarity threshold, in a bounded loop so it can refine), and composes an answer strictly from the retrieved context. Every answer carries a sources list. When retrieval returns nothing relevant, the agent refuses instead of hallucinating. Retrieved document text is treated as untrusted input (prompt-injection aware).

**Chat / API.** NestJS exposes endpoints for documents (upload, list, status, delete), chat (ask a question), conversations (history), and health probes. Responses are plain JSON. Conversation history is stored in MongoDB; the last N turns are passed to the agent for continuity, but fresh retrieval runs on every question.

## Tech stack

| Concern                  | Choice                                                        |
| ------------------------ | ------------------------------------------------------------- |
| Framework                | NestJS + TypeScript                                           |
| Queue / cache / sessions | Redis + BullMQ                                                |
| Vector store             | Qdrant (self-hosted)                                          |
| Metadata + chat history  | MongoDB                                                       |
| Embeddings               | Local model in-process via Transformers.js (all-MiniLM-L6-v2) |
| LLM / agent              | Claude API (Anthropic)                                        |
| File storage             | Local filesystem (S3 adapter behind interface)                |
| Infra                    | Docker, Kubernetes, GitHub Actions                            |

## Getting started

> Prerequisites: Node.js v20+, Docker, an Anthropic API key.

```bash
# install dependencies
npm install

# copy environment template and fill in values
cp .env.example .env

# start dependencies (Redis, Qdrant, MongoDB) via Docker
# docker compose up -d   # (added later in the build)

# run the app in watch mode
npm run start:dev
```

API documentation (Swagger) is available at `/api` when the app is running.

## Configuration

All configuration is via environment variables. See `.env.example` for the full list. Secrets are never committed.

## Project status

v1 in active development. Built incrementally in dependency order: ingestion, then retrieval + agent, then chat/API, then infra.

## Implementation notes and known limitations

Deliberate v1 simplifications, kept simple so the tradeoffs are clear:

- **Chunking is fixed-size (by character count) with overlap.** A chunk can cut mid-sentence or mid-word; overlap softens this but does not eliminate it. See [Design decisions and v2 path](#design-decisions-and-v2-path).
- **Embeddings run in-process.** The embedding model runs inside the API process, so embedding work competes with request handling for CPU. Fine at portfolio and dev scale; see [Design decisions and v2 path](#design-decisions-and-v2-path) for the production shape.
- **Digital documents only (no OCR).** Scanned or image-only PDFs have no text layer; the pipeline detects empty extraction and fails the document with a clear reason rather than storing an empty record. OCR is on the roadmap.
- **File-type validation is mime-based.** Uploads are checked against an allowlist of mime types; deeper content validation is a future hardening step.

## Design decisions and v2 path

### Embeddings

**v1 choice: a small open-source model (`all-MiniLM-L6-v2`, 384 dimensions) running in-process via Transformers.js (ONNX runtime).** Embeddings sit behind an `EmbeddingService` interface, so the provider is a one-line swap.

Why this for v1:

- **Free and keyless.** No second paid API key; the only paid dependency in the project is the Claude API.
- **Single language, single deployment.** Everything stays in TypeScript and one container, which kept the build fast.
- **Good enough for the job.** MiniLM is small and fast, and its retrieval quality is solid for English prose at this scale.

Options that were considered:

| Option                                                             | Pros                                                              | Cons                                                                                |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| In-process Node model (chosen)                                     | Free, simplest to run, one deployment                             | Competes with the API for CPU; narrower model choice; weights download on first run |
| Python sidecar (sentence-transformers behind a small HTTP service) | Full Python model ecosystem; embedding load isolated from the API | Second runtime, second image, inter-service calls to handle                         |
| Hosted embedding API (OpenAI, Voyage AI, Cohere)                   | Highest quality, nothing to operate                               | Paid per token; document text leaves your network                                   |

**v2 recommendation:** a hosted embedding API for most production deployments, because quality is higher and there is nothing to operate. Anthropic does not offer an embeddings model and points to Voyage AI, which pairs naturally with a Claude-based agent; OpenAI's embedding models are the other common choice. Self-hosting (the Python sidecar, or a dedicated embedding server) remains the right call when documents must not leave the network or when volume makes per-token pricing expensive.

**Switching models requires re-embedding.** Vectors from different models are not comparable, and dimensions usually differ (MiniLM is 384; hosted models are typically 1024 or more). A model change means creating a new Qdrant collection with the new dimension and re-running ingestion for every document. Query embeddings must always use the same model as the stored vectors.

### Chunking

**v1 choice: fixed-size character windows with overlap** (defaults: 1000 characters, 150 overlap, tunable via `CHUNK_SIZE` and `CHUNK_OVERLAP`). Each chunk carries its index and start/end offsets for citations.

Why this for v1: it is simple, deterministic, and has no tokenizer dependency, which makes it a clean baseline to measure improvements against.

Known weakness: splits ignore structure, so a chunk can start or end mid-sentence, and a single chunk can straddle two unrelated sections.

**v2 improvements, roughly in order of value:**

1. **Recursive, structure-aware splitting.** Split on paragraphs first, then sentences, then words, only falling back to a hard cut when a single unit is too large. Keeps chunks semantically whole.
2. **Token-based sizing.** Size chunks in tokens of the embedding model rather than characters, so chunks never exceed the model's input limit and sizes are consistent across languages.
3. **Document-structure awareness.** Respect headings and sections (especially in Markdown and docx), and prepend the section heading to each chunk so it carries its own context.
4. **Semantic chunking.** Place boundaries where the topic shifts, detected by embedding similarity between adjacent sentences. Higher quality, higher ingestion cost.
5. **Measure before tuning.** Build a small retrieval evaluation set (questions with known answer passages) and compare strategies on hit rate, rather than tuning chunk size by feel.

## Architecture decisions

Every significant design choice is recorded as an Architecture Decision Record in [`docs/adr/`](docs/adr/README.md): the context, the decision, the alternatives considered, and the consequences.

## Roadmap

Planned enhancements beyond v1:

- [ ] Hosted embedding provider (Voyage AI or OpenAI) behind the existing `EmbeddingService` interface
- [ ] Recursive, structure-aware, token-sized chunking
- [ ] Retrieval evaluation set for measuring chunking and embedding changes
- [ ] Inline citations (claim-level source tagging, in addition to the sources list)
- [ ] OCR support for scanned documents and image-only PDFs
- [ ] Reranking of retrieved results for higher precision
- [ ] Hybrid search (vector + keyword)
- [ ] Query rewriting / expansion
- [ ] Multi-agent decomposition (researcher / summarizer / critic)
- [ ] Multi-tenant isolation
- [ ] SSE streaming responses
- [ ] Conversation-history summarization for long sessions
- [ ] Full authentication (v1 ships a simple API-key guard)
- [ ] S3 storage adapter (interface already in place)
- [ ] error handling through a built-in and global exceptions layer

## License

MIT
