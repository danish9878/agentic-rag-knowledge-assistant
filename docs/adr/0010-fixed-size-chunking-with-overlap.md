# ADR-0010: Fixed-size character chunking with overlap

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Whole documents are too coarse to embed as single vectors: a question about one paragraph would retrieve the entire document. Text must be split into chunks that are embedded and retrieved individually.

## Decision

- Split normalized text into **fixed-size character windows with overlap**: defaults `CHUNK_SIZE=1000`, `CHUNK_OVERLAP=150`, both configurable.
- Each chunk carries its `index` and `startOffset`/`endOffset` for traceable citations.
- Whitespace is normalized before chunking.

## Alternatives considered

- **Recursive / structure-aware splitting** (paragraphs, then sentences, then words).
- **Token-based sizing** using the embedding model's tokenizer.
- **Semantic chunking** (boundaries where topic shifts, detected via embeddings).

These produce better chunks but add complexity. Fixed-size is a deterministic baseline to measure improvements against.

## Consequences

- Chunks can cut mid-sentence or mid-word; overlap softens but does not eliminate this.
- Improvements are listed in the README ("Design decisions and v2 path"). Changes should be measured with a retrieval evaluation set rather than tuned by feel.
