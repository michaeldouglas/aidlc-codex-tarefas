# Build vs. Buy Assessment — Mandatory GitHub Publication

## Decision Context

The upstream [Intent Statement](../intent-capture/intent-statement.md) requires AI-DLC to block `Completed` until all changes are reviewed, committed, published to a branch, represented by a Pull Request and confirmed on GitHub by exact SHA. The user also confirmed that the solution is Codex-only and must reuse the GitHub MCP already present in the process.

## Options

### Option A — Build a separate GitHub integration

Create new authentication, repository, Pull Request and commit-verification capabilities inside AI-DLC.

- Advantage: full control.
- Disadvantages: duplicates the installed MCP, expands credential handling and increases maintenance/security burden.
- Verdict: reject.

### Option B — Buy or adopt an external release product

Delegate publication and Pull Request creation to a SaaS or release automation tool.

- Advantage: mature automation features.
- Disadvantages: new dependency and possible cost; generic release tooling does not naturally own the AI-DLC terminal-state transition or its pre-commit approval.
- Verdict: reject.

### Option C — Delegate everything to GitHub Actions

Trigger remote automation after code reaches GitHub.

- Advantage: strong repository-native automation after push.
- Disadvantage: cannot prove or enforce the initial transition from an unpublished local workspace; it begins too late to solve the motivating failure.
- Verdict: complementary only, not the core solution.

### Option D — Hybrid: build the completion policy, reuse Git and GitHub MCP

AI-DLC implements the deterministic gate and audit semantics. Existing Git capabilities preserve the reviewed local commit and branch history; the existing GitHub MCP provides authenticated GitHub-side operations, Pull Request creation and exact-SHA confirmation.

- Advantages: directly solves the workflow-state problem, reuses installed capabilities, adds no paid dependency and avoids parallel authentication.
- Tradeoff: first release is intentionally Codex-specific and depends on MCP health and permissions.
- Verdict: recommended.

## Evaluation Matrix

Scores range from 1 (poor) to 5 (strong).

| Criterion | Separate integration | External product | Actions-only | Hybrid AI-DLC + MCP |
|---|---:|---:|---:|---:|
| Solves local-to-remote completion gap | 5 | 3 | 1 | 5 |
| Reuses existing capability | 1 | 1 | 3 | 5 |
| Supports exact remote SHA proof | 5 | 4 | 4 | 5 |
| Supports pre-commit human review | 4 | 2 | 1 | 5 |
| Avoids new cost/dependency | 2 | 1 | 4 | 5 |
| Minimizes credential duplication | 1 | 2 | 4 | 5 |
| Codex fit | 3 | 2 | 2 | 5 |
| **Total** | **21/35** | **15/35** | **19/35** | **35/35** |

## Recommended Capability Boundary

AI-DLC should own:

- determining whether the workspace is an applicable Git repository;
- computing elapsed wall-clock duration from intent start to commit;
- presenting remote, branch, complete modified-file set and commit message for approval;
- preventing `Completed` while any required evidence is absent;
- preserving incomplete state and actionable failure details on retryable errors;
- recording remote, branch, commit SHA, Pull Request URL and GitHub confirmation.

The existing GitHub MCP should own GitHub-side capabilities:

- authenticated identity and repository access checks;
- inspection of remote branches and repository content;
- Pull Request creation or lookup;
- retrieval of the exact remote commit SHA;
- confirmation that GitHub can resolve the commit and associate the published branch/PR.

Git remains responsible for the reviewed local staging, commit and branch push so the repository receives the complete workspace change set exactly as approved.

## Failure and Retry Policy

| Failure | Required outcome |
|---|---|
| No Git repository | Publication condition is not applicable; record reason explicitly |
| Git repository without valid GitHub remote | Block completion and request configuration |
| GitHub MCP unavailable or unauthenticated | Block completion and preserve retry path |
| Branch push rejected | Keep workflow incomplete; do not substitute a different branch silently |
| Pull Request creation fails | Keep workflow incomplete; retry or discover an existing PR |
| Exact SHA cannot be retrieved from GitHub | Keep workflow incomplete even if local push reported success |
| Repository rules reject the change | Surface the rule failure and remain incomplete |

## Final Recommendation

Choose the hybrid option. Build only the AI-DLC-specific completion transaction and reuse the existing GitHub MCP for remote operations and proof. This preserves the product differentiator—verifiable completion—without rebuilding GitHub integration capabilities already present in Codex.

Primary sources: [GitHub MCP Server](https://github.com/github/github-mcp-server), [GitHub Pull Requests](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request), [commit endpoints](https://docs.github.com/en/rest/commits), and [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches).
