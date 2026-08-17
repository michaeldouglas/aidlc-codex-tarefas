# Requirements Analysis Questions

**Interaction Mode:** Chat

## Context reviewed

These questions only cover decisions not already fixed by `intent-statement.md`,
`scope-document.md`, the brownfield `business-overview.md`, `architecture.md`,
and `code-structure.md`, plus the applicable team practices. Existing decisions
remain authoritative: GitHub publication is mandatory for Git repositories;
the workflow stays incomplete on failure; publication uses a `feature/<name>`
branch and a pull request; all reviewed changes are included; and the GitHub
MCP must confirm the published commit SHA.

## Questions

### Q1. Which base and target branch rule should the publication use?

A. Use the GitHub repository's default branch as both the feature-branch base and pull-request target (recommended)
B. Use the current local branch as the base, but target the GitHub default branch
C. Use the current local branch as both base and pull-request target
D. Require the user to select the base and target on every publication
X. Other (please specify)

[Answer]: A

### Q2. In which state should the pull request be opened?

A. Ready for review after the required tests pass (recommended)
B. Always as a draft
C. Draft first, then automatically mark ready after SHA confirmation
D. Ask the user on every publication
X. Other (please specify)

[Answer]: A

### Q3. How should approval of the pre-commit preview behave if the repository changes afterward?

A. Bind approval to an exact snapshot; any change to remote, branch, file set, content, or commit message invalidates approval and requires a new preview (recommended)
B. Keep approval valid when only file contents change
C. Keep approval valid when files are added or removed
D. Keep approval valid until the workflow session ends
X. Other (please specify)

[Answer]: A

### Q4. What should happen when secret scanning reports a possible credential?

A. Block publication with no bypass in the MVP; report only the file and rule, never the secret value (recommended)
B. Allow an explicit, audited user override for each finding
C. Allow repository-level allowlist entries committed with the change
D. Warn but continue publication
X. Other (please specify)

[Answer]: A

### Q5. What should happen if a same-named remote branch or pull request already exists but does not match the local publication identity?

A. Reuse only an exact repository/branch/commit/PR match; otherwise block and require explicit resolution (recommended)
B. Force-update the existing remote branch
C. Create an automatically suffixed branch and a new pull request
D. Add the local commit to the existing branch and pull request regardless of its current head
X. Other (please specify)

[Answer]: A

### Q6. How should elapsed task time be represented?

A. Put a human-readable duration in the commit body and persist start/end timestamps plus total seconds in publication evidence (recommended)
B. Put only the human-readable duration in the commit subject
C. Persist timestamps in evidence only, without duration in the commit
D. Put start and end timestamps directly in the commit body
X. Other (please specify)

[Answer]: A
