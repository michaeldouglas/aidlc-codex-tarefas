# Application Design Questions

**Interaction Mode:** Guide me

## Context reviewed

These questions refine the architecture defined by `requirements.md` against
the brownfield `architecture.md` and `component-inventory.md`. User Stories and
Refined Mockups were intentionally skipped, and the applicable team practices
come from `team.md` and `project.md`. This is a Codex CLI workflow feature, not
a web UI or AWS workload; the user-facing surface is the existing structured
question and terminal output mechanism.

## Questions

### Q1. Which component boundary should own publication?

A. Add a narrow publication coordinator, a pure policy/evidence module, a local Git adapter, and a Codex MCP bridge; terminal state depends only on the evidence validator (recommended)
B. Put all publication behavior in one new CLI file
C. Embed Git, MCP, and evidence logic directly in `aidlc-state.ts`
X. Other (please specify)

[Answer]: A

### Q2. How should the deterministic core interact with the existing GitHub MCP?

A. The Codex conductor invokes MCP operations and submits normalized receipts to deterministic publication commands; the core never receives the PAT or raw authenticated payloads (recommended)
B. The TypeScript core calls GitHub HTTP endpoints directly with `GITHUB_PAT_TOKEN`
C. Replace MCP usage with GitHub CLI commands
X. Other (please specify)

[Answer]: A

### Q3. How should publication participate in workflow routing?

A. Add an explicit `publish-workflow` directive after final-stage approval; keep workflow `Status: Running` while its evidence state advances, and allow terminal mutation only after `verified` (recommended)
B. Encode publication as a sequence of generic `print` directives without a typed publication directive
C. Perform the full publication synchronously inside the final `report --result approved`
X. Other (please specify)

[Answer]: A

### Q4. How should the approved commit be constructed without damaging the user's dirty working tree or current index?

A. Use an isolated temporary Git index rooted at the remote default tree, create the approved tree/commit through Git plumbing, and leave the current branch and index untouched (recommended)
B. Create a temporary Git worktree and copy the approved workspace snapshot into it
C. Checkout the feature branch in place and stage everything in the user's current index
X. Other (please specify)

[Answer]: A

### Q5. Where should durable publication state and evidence live?

A. Under `<record>/publication/`, with schema-versioned preview, attempt, and verified-evidence JSON written atomically and referenced by audit events (recommended)
B. Only as prose rows in the audit Markdown shard
C. In one shared publication file at the workspace root
X. Other (please specify)

[Answer]: A

### Q6. How should the Codex-only policy be activated while keeping the core portable?

A. Set an explicit `AIDLC_COMPLETION_PUBLICATION=github-pr` environment policy in the Codex project configuration; the provider-neutral core guard activates from that value (recommended)
B. Auto-enable whenever a GitHub MCP server entry exists
C. Auto-enable whenever any Git remote URL contains `github.com`
X. Other (please specify)

[Answer]: A
