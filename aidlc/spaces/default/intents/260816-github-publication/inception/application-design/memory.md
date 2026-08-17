# Application Design Memory

## Interpretations

- 2026-08-17T00:20:00Z — Application Design is CLI/control-plane architecture; User Stories and visual mockups were skipped by the approved minimal workflow, so UX support applies to structured preview, approval, success, and error states rather than graphical components.
- 2026-08-17T00:20:00Z — AWS infrastructure is not applicable; the feature uses local Git plus the already configured GitHub MCP and introduces no hosted service or deployment resource.
- 2026-08-17T00:35:00Z — The user selected option A for Q1–Q6; the design uses provider-neutral ports/adapters, normalized MCP receipts, a typed publish-workflow directive, an alternate Git index, per-intent JSON evidence, and explicit Codex environment activation.
- 2026-08-17T00:50:00Z — Reviewer iteration 1 was NOT-READY; all canonical schemas/digests are now explicit, repository inspection precedes prepare, MCP receipts originate only from Codex host PostToolUse events, and the terminal guard uses a narrow read-only local Git facts port under lock.
- 2026-08-17T01:00:00Z — Reviewer iteration 2 exhausted the review budget with one residual finding; non-Git completion now has an explicit persisted `NotApplicableEvidence` variant in `verified-evidence.json`, created during classification and revalidated under the terminal lock.

## Deviations

- 2026-08-17T00:20:00Z — None.

## Tradeoffs

- 2026-08-17T00:20:00Z — Six architecture questions focus on boundaries that cannot safely be inferred from requirements alone; generic architecture-style and storage questions were omitted because the brownfield modular CLI and filesystem persistence are already established.
- 2026-08-17T00:35:00Z — Final-stage approval completes the stage but not the workflow; durable publication checkpoints add round trips while preventing network work, human review, and terminal mutation from collapsing into one unsafe transaction.
- 2026-08-17T00:35:00Z — An alternate Git index and commit-tree preserve the user's current branch/index and materialize one deterministic delta over the remote default parent, at the cost of cross-platform Git-plumbing tests.
- 2026-08-17T00:50:00Z — Local MCP evidence is operational rather than hardware-backed attestation; the trusted boundary explicitly includes the OS account, Codex host, connector, hooks, framework, and Git, because an account able to rewrite every local control cannot be defeated by local JSON signatures.
- 2026-08-17T00:50:00Z — The guard re-hashes local facts under the terminal lock to close the last-moment drift race; remote fetch/push/MCP remain forbidden under that lock.

## Open questions

- 2026-08-17T00:20:00Z — Resolved 2026-08-17T00:35:00Z: component decomposition, MCP bridge, typed routing, non-destructive Git construction, evidence location, and Codex-only activation were accepted as recommended.
- 2026-08-17T00:50:00Z — Reviewer iteration 1 findings addressed; re-review must confirm schema completeness, acyclic protocol, trusted-host receipt provenance, exact default SHA, and full FR/NFR coverage.
- 2026-08-17T01:00:00Z — Reviewer iteration 2 residual non-Git evidence contract resolved after the maximum two review iterations; no architecture questions remain.
