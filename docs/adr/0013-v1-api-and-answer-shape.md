# ADR-0013: v1 API and answer shape

- **Status:** Accepted (pending implementation)
- **Date:** 2026-09-27

## Context

The API surface and answer format affect the agent, persistence, and clients. Several richer options (streaming, inline citations, full auth) cost build time without changing what the project demonstrates.

## Decision

- **Plain JSON responses**, no streaming.
- **Sources list appended** to each answer (document and chunk references), rather than inline claim-level citations.
- **Simple API-key guard** on all endpoints.
- **Conversation history**: stored in full in MongoDB; the last N turns are passed to the agent. Fresh retrieval runs on every question: history provides continuity, retrieval provides grounding.

## Alternatives considered

- **SSE streaming.** Better UX, more complexity; on the roadmap.
- **Inline citations.** More precise attribution; on the roadmap.
- **Full authentication / per-user keys.** Needed for multi-tenant use; on the roadmap.
- **History summarization.** Needed for long sessions; on the roadmap.

## Consequences

- Clients wait for the full answer.
- The sources list proves grounding at document/chunk level but not claim level.
