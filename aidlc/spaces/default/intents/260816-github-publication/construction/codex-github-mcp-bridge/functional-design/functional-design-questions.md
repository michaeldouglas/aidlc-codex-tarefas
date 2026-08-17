# Functional Design Questions — codex-github-mcp-bridge

## Decision reuse

No new question is required. The approved requirements and Application Design
fix the connector (`mcp__github__*`), required operations, ready-PR policy,
independent SHA readback, host-provenance boundary, idempotency, timeouts, and
redaction behavior.

## Resolution

Proceed directly. This unit is a non-UI `library`; `frontend-components.md` is
not applicable. Missing host delivery of GitHub MCP PostToolUse events is a
runtime prerequisite failure, not a reason to accept conversational evidence.

