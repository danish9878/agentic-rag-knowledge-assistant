# ADR-0009: Text-only extraction using the strategy pattern

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Uploaded files come in several formats, each needing a different parser. Scanned (image-only) documents need OCR, which adds dependency weight and failure modes without strengthening the RAG story.

## Decision

- v1 extracts text from **digital documents only**: `.txt`, `.md`, text-based `.pdf` (`pdf-parse`), and `.docx` (`mammoth`). No OCR.
- Extraction uses the **strategy pattern**: an abstract `TextExtractor` with `supports(mimeType)` and `extract(buffer)`, one implementation per format, and an `ExtractionService` that dispatches to the first extractor that supports the file.
- Empty extraction output fails the document with a clear reason (typically a scanned PDF).
- Uploads are validated against an explicit allowlist of mime types.

## Alternatives considered

- **OCR in v1.** Broader input support, at significant cost.
- **A single extractor with a switch on mime type.** Simpler at first; every new format edits the same function.

## Consequences

- Adding OCR later means writing one more `TextExtractor`; the dispatcher does not change.
- Mime-based validation is a first pass; content-based validation is future hardening.
