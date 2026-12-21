# ADR-0002: Single LLM provider (Claude) for the agent

- **Status:** Accepted (pending implementation)
- **Date:** 2026-09-27

## Context

An earlier document pipeline the author built used several LLM providers for separate stages (translation, categorization, field extraction). Current models handle extraction, reasoning, and tool-calling in one model, and each extra provider adds a paid key, an SDK, and failure modes.

## Decision

Use the **Claude API** as the only LLM in the project. Claude drives the agent, including tool-calling and answer composition.

## Alternatives considered

- **Multiple providers per stage.** Some per-task quality gains, at the cost of keys, cost, and complexity. Not justified for this scope.

## Consequences

- One paid dependency, with a spend cap set in the provider console.
- Claude does not produce embeddings, so embeddings need a separate solution (see ADR-0011).
- Switching LLM provider later means replacing the agent client; keep provider-specific code isolated in the agent module.
