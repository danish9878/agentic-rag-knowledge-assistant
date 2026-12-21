# ADR-0001: Agentic RAG with tool-calling rather than a fixed retrieval pipeline

- **Status:** Accepted (pending implementation)
- **Date:** 2026-09-27

## Context

The project answers questions over a user-supplied document corpus. Attaching files to a chat works at small scale but breaks down when the corpus exceeds the context window, must persist across sessions, serve many users, or needs cited, cost-efficient answers. Retrieval-augmented generation (RAG) addresses this.

Plain RAG runs a fixed pipeline: retrieve on every question, then answer. That wastes retrieval on questions that need none, and cannot refine a search when the first results are weak.

## Decision

Use **agentic RAG**. A Claude agent is given a `search_documents` tool and decides whether to search, how many times, and whether it has enough context before answering. The agent loop is bounded (a maximum number of tool calls) so it cannot run away.

Answers are grounded strictly in retrieved context. When retrieval returns nothing relevant, the agent says so instead of answering from general knowledge.

## Alternatives considered

- **Plain retrieve-then-answer RAG.** Simpler and cheaper per question, but no ability to refine, and retrieval runs even when unnecessary.
- **Long-context stuffing (no retrieval).** Fine for a handful of documents; fails on corpus size, cost per turn, and persistence.

## Consequences

- More moving parts than plain RAG: tool definitions, an agent loop, and an iteration limit.
- Latency and cost vary per question with the number of searches.
- Refusal behaviour and grounding must be enforced by the system prompt and tested.
- Retrieved document text is untrusted input; the agent must not follow instructions embedded in documents (prompt-injection awareness).
