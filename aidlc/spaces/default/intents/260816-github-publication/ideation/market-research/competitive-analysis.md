# Competitive Analysis — GitHub Publication Gate for Codex

## Research Context

This analysis operationalizes the problem defined in the upstream [Intent Statement](../intent-capture/intent-statement.md): an AI-DLC workflow must not reach `Completed` while its work exists only in the local Codex workspace. The approved market boundary is deliberately narrow: the first version applies only to the Codex harness and reuses the GitHub MCP already available in the process.

This is an internal workflow capability, not a standalone commercial product. “Competition” therefore means alternative ways to guarantee that completed work is remotely reviewable and traceable.

## Alternatives Compared

| Alternative | Branch and PR support | Remote SHA evidence | Human pre-commit review | Can block AI-DLC `Completed` | Fit |
|---|---:|---:|---:|---:|---|
| Existing GitHub MCP + AI-DLC completion rule | Strong | Strong | Strong when orchestrated by AI-DLC | Strong | Best fit |
| GitHub CLI as a separate dependency | Strong | Strong | Possible | Requires custom orchestration | Viable fallback, redundant here |
| GitHub Actions after push | Strong after publication | Strong after trigger | Weak before commit | Cannot prevent a missing initial push by itself | Complementary |
| Manual Git/PR checklist | Variable | Manual | Strong | Weak and error-prone | Insufficient |
| External release automation SaaS | Usually strong | Usually strong | Product-dependent | Requires integration and possible cost | Disproportionate |

GitHub documents Pull Requests as proposals between two different branches, establishing the branch boundary required by this intent. The official GitHub MCP Server connects AI tools to repository, commit and Pull Request operations and supports granular tool configuration. Sources: [GitHub MCP Server](https://github.com/github/github-mcp-server), [creating a Pull Request](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request), and [MCP toolset configuration](https://docs.github.com/en/copilot/how-tos/provide-context/use-mcp-in-your-ide/configure-toolsets).

## Observed Workspace Evidence

Evidence collected on 2026-08-16:

- Local remote: `origin = git@github.com:michaeldouglas/aidlc-codex-tarefas.git`.
- Authenticated GitHub MCP identity: `michaeldouglas`.
- Local active branch: `feature/construction`.
- Remote branches returned by GitHub MCP: `main` and `feature/inception`.
- Therefore, the current local branch was not remotely observable at research time.

This is direct evidence of the failure mode described in the Intent Statement: local progress and remote publication can diverge unless completion checks both states.

## Differentiation Strategy

The differentiator is not “another way to push.” It is a transactional definition of completion owned by AI-DLC:

1. Show remote, target branch, complete modified-file set and planned commit message before mutation.
2. Require explicit human approval.
3. Publish to a non-default branch.
4. Open a Pull Request through the existing GitHub MCP.
5. Query GitHub for the exact commit SHA.
6. Permit `Completed` only when every prior condition has evidence.

Generic CI/CD systems begin after a push or respond to repository events. This capability closes the earlier gap by governing the transition from local work to remotely proven work.

## Competitive Risks

- **MCP availability:** if the GitHub MCP is absent, read-only, unauthenticated or missing required toolsets, completion must remain blocked.
- **Permission mismatch:** repository read access does not imply permission to publish a source branch or open a Pull Request.
- **Remote drift:** the target branch can change between local review and publication; evidence must be collected after the push.
- **Duplicate PRs:** retries must detect an existing Pull Request for the same head/base pair rather than opening duplicates.
- **False success:** a successful local commit or process exit is not proof that GitHub contains the SHA.

## Positioning Conclusion

The recommended position is “completion with remote proof” for Codex. The AI-DLC owns policy and state gating; the already-installed GitHub MCP owns GitHub-side identity, Pull Request operations and remote verification. This is narrower and more defensible than introducing a general release platform.
