# Market Trends — Verifiable GitHub Delivery from AI Agents

## Connection to the Intent

The upstream [Intent Statement](../intent-capture/intent-statement.md) changes `Completed` from a local state into an externally verifiable delivery state. Current GitHub platform direction supports that model: AI agents can operate through MCP, Pull Requests remain the collaboration boundary, and repository rules can enforce review and checks before merge.

## Trend 1 — AI-Native Repository Operations Through MCP

GitHub's official MCP Server exposes repository, issue, Pull Request, workflow and code-analysis capabilities to AI tools. It supports selecting only necessary toolsets or individual tools, which favors least-privilege integrations over broad, custom API wrappers. Source: [official GitHub MCP Server](https://github.com/github/github-mcp-server) and [GitHub MCP toolset configuration](https://docs.github.com/en/copilot/how-tos/provide-context/use-mcp-in-your-ide/configure-toolsets).

**Implication:** using the existing GitHub MCP is aligned with the platform direction and avoids a second GitHub integration surface.

## Trend 2 — Pull Requests as the Reviewable Delivery Boundary

GitHub requires Pull Requests to compare different branches and presents them as the mechanism for proposing, reviewing and merging changes. Protected branches and rulesets can require approving reviews and passing status checks before merge. Sources: [creating a Pull Request](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request) and [managing protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches).

**Implication:** branch + Pull Request is stronger evidence than a direct push to the default branch and matches the existing trunk-based practice.

## Trend 3 — Machine-Verifiable Commit Identity

GitHub's commit APIs support retrieving a specific commit, listing branches that contain a head commit and listing Pull Requests associated with a commit. Source: [GitHub REST commit endpoints](https://docs.github.com/en/rest/commits).

**Implication:** remote confirmation should query the exact SHA after publication; a zero exit code from `git push` is insufficient as final evidence.

## Trend 4 — Policy as Code Around Repository Changes

GitHub rulesets and protected branches increasingly express requirements such as review, status checks and restrictions on direct updates. Source: [available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).

**Implication:** AI-DLC should complement repository governance by preventing its own terminal state before remote evidence exists. It should not attempt to replace GitHub branch rules or auto-merge the Pull Request.

## Trend Assessment

| Trend | Relevance | Confidence | Response |
|---|---|---|---|
| AI agents using MCP for repository work | High | High, official platform evidence | Adopt existing GitHub MCP |
| PR-centric collaboration | High | High, established GitHub workflow | Require a non-default branch and PR |
| Remote SHA verification | High | High, official commit API | Make exact SHA lookup a completion condition |
| Rulesets and protected branches | Medium | High | Respect them and surface failures |
| Fully autonomous publication | Low for this intent | Assumption | Retain explicit pre-commit human approval |

## Audience and Opportunity

There is no meaningful revenue TAM/SAM/SOM for this internal feature. The addressable audience is the set of Codex AI-DLC users working in Git repositories with a configured GitHub remote and functional GitHub MCP credentials. The immediate opportunity is operational: eliminate false completion and make every terminal workflow externally reviewable.

## Assumptions to Validate Later

- The installed MCP toolset continues to expose repository, Pull Request and commit-read capabilities.
- The authenticated identity has sufficient access to publish the selected branch and open the Pull Request.
- GitHub Enterprise Server support is not required for the first Codex-only release.
- Repository-specific rules may reject publication; such rejection is a valid blocked outcome, not a reason to mark the workflow complete.
