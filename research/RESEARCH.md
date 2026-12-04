# Agent skills research: cases, techniques, backend and system-design skills

Verified: 2026-12-04. Every row links the page or repo it was checked against.
This is a research note. It changes nothing in `catalog.json`. The proposed entries
at the end are for review before anyone adds them.

Starting point: Uber's post "How Uber Evals 1 Million Agent Skill Invocations a Month"
(https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/). The part checked for
this note: an eval suite of about 5% golden cases (fixed input, expected output, tool
mocks), 80% real prompts graded on trajectory and 15% author-judged, run in clean-room
remote environments. It also says evals that pass 70-90% of runs can be more useful
than ones that pass 100%. Its "what's next" list includes A/B testing skills and skill
recommendations.

---

## 1. Case studies

| Who | Date | Link | Practices that matter |
| --- | --- | --- | --- |
| Anthropic, Claude Code team (Thariq Shihipar) | 2026-06-03 | https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/ | Verification skills had the biggest measured effect on output. A Gotchas section grown from real failures is the highest-signal part of a skill. Descriptions are trigger phrases written for the model. A PreToolUse hook logs skill invocations to find popular and under-triggering skills. |
| AutoScout24 (Dominik Bermühler) | 2026-05-07 | https://tech.autoscout24.com/blog/posts/designing-a-coding-agent-skills-marketplace/ | Git repo in plugin-marketplace format: the root registry holds only names and paths. A custom linter is a required CI check (structure, registry consistency, CODEOWNERS, version bump). Codex users install with `npx skills add`. No formal evals. |
| Vercel (Jude Gao) | 2026-01-27 | https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals | With/without ablation on APIs outside training data. Skill by default: 53% (never invoked in 56% of cases). Always-on AGENTS.md index: 100%. Compressing the index from about 40KB to 8KB did not lower the pass rate. Measure trigger rate separately from task success. |
| NVIDIA (SkillEvaluator) | 2026-08-19 | https://developer.nvidia.com/blog/evaluating-ai-agent-skill-performance-with-nvidia-skillevaluator/ | Three tiers: static checks (schema, injection, secrets, license), embedding overlap across the catalogue, then paired live runs with and without the skill. Average lift +31. Token use is not reliably lower: one skill used 76.9% fewer tokens, another 120.3% more. Negative cases, where the skill should not trigger, are part of the dataset. |
| Intercom (Brian Scanlan) | 2026-03-19 | https://ideas.fin.ai/p/how-we-use-claude-code-today-at-intercom | Lifecycle events go to OpenTelemetry without prompts or tool input. A SessionEnd hook uses Haiku to classify gaps (missing_skill, wrong_info) and opens issues. A hook blocks raw `gh pr create` unless the create-pr skill was loaded. Evals for the most-used skills. |
| Stripe, via a LangChain case study | 2026-08-03 | https://www.langchain.com/blog/how-stripe-built-their-knowledge-ai-platform-on-deep-agents | Layered skill profiles (base, function, user), with some skills pinned to always load. `allowedTools` loads only the selected skills' tools. Quality dropped above about 150 skills plus the system prompt. A RAG or classifier prefilter is planned. |
| Sanity (Knut Melvær) | 2026-06-22 | https://www.sanity.io/blog/skills-are-how-your-company-works | Publishing is blocked when a description is too long. Each sync writes the commit SHA back so drift is visible. Evals build on Anthropic's skill-creator. The CMS authoring flow is overkill for one person. |
| Block (Angie Jones) | 2026-02-15 | https://engineering.block.xyz/blog/3-principles-for-designing-agent-skills | Anything reproducible goes in a script with binary checks. The agent keeps interpretation. Constraints are written as hard rules ("a constitution, not a suggestion"). Role bundles of skills. No formal evals. |
| Spotify (Max Charas, Marc Bruggmann) | 2025-11-24 | https://engineering.atspotify.com/2025/11/context-engineering-background-coding-agents-part-2 | Prompts are static and version-controlled. They describe the end state and preconditions, including when not to act. One narrow `verify` tool runs format, lint and tests and summarises the log. After a session the agent is asked what the prompt lacked. The team says it has no structured way to evaluate prompts yet. |
| GitHub (Matt Nigh) | 2025-11-19 | https://blog.github.com/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/ | From 2,500+ agents.md files: one specialist job beats a general helper. Commands with flags go early. One real snippet beats prose. Boundaries in three tiers: always, ask first, never. |
| Datadog frontend (Simon Boudrias), dev.to | 2025-09-26 | https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0 | The root AGENTS.md routes to nested files. A git-ignored AGENTS.local.md holds personal overrides. Docs are tested with 1-2 example prompts per task, edited until the agent succeeds. |
| Thoughtworks Technology Radar | 2026-04-15 | https://www.thoughtworks.com/radar/tools/claude-code-plugin-marketplace | Rated Trial. Copying skills and commands from a wiki caused version drift. The recommendation is Git-hosted team marketplaces synced by the CLI. |
| Cloudflare (Matt Carey) | 2026-02-20 | https://blog.cloudflare.com/code-mode-mcp/ | Two tools, `search()` and `execute()`, cover 2,500+ endpoints in about 1,000 tokens. One MCP tool per endpoint would take about 1.17M. The agent filters the spec in code, not in context. |
| Anthropic (Adam Jones, Conor Kelly) | 2025-11-04 | https://www.anthropic.com/engineering/code-execution-with-mcp | Tools are exposed as code files the agent discovers on demand, and large results are filtered in code (about 150,000 tokens down to 2,000). Working code plus a SKILL.md becomes a reusable skill. |
| Snyk (ToxicSkills audit) | 2026-02-05 | https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/ | 3,984 public skills scanned: 13.4% had critical issues and 76 malicious payloads were confirmed. Red flags: `curl \| bash`, base64-obfuscated commands, fetching remote content at runtime. Treat skills as high-privilege software. |

### Patterns that recur across companies

1. **A Git repo is the registry, and entries point to the source.** AutoScout24, Block, Sanity and the Thoughtworks blip all moved from copying to Git-hosted, reviewed sources. This matches the catalogue's "references, never copies" rule.
2. **A mechanical gate runs before human review.** AutoScout24 runs a required linter, Sanity caps description length, and NVIDIA's Tier 1 runs schema and security checks. Agents write many of these files, and a linter catches what reviewers miss.
3. **The description is the trigger, and it often fails to fire.** Vercel measured a skill never invoked in 56% of cases. Anthropic writes descriptions as trigger phrases. Langfuse, NVIDIA and agentskills.io all test should-trigger and should-not-trigger prompts separately from task success.
4. **Usage comes from hooks or telemetry, not from memory.** Anthropic uses a PreToolUse hook, Intercom uses OpenTelemetry plus a SessionEnd classifier, and Uber indexes traces. All of them use the data to find dead and under-triggering skills.
5. **Fixed flows go in scripts, not in agent judgement or large MCP surfaces.** Block, Spotify, Cloudflare and Anthropic each give the same reason: deterministic results and far less context.
6. **The context budget is real.** Stripe saw quality degrade above about 150 skills. Claude Code drops descriptions once the listing passes 1% of the context window. Vercel's always-on index beat a skill that might not load. Small always and core tiers are the right instinct.
7. **Skills are a supply chain.** Snyk found malicious skills, and skills.sh now shows three auditors' verdicts. A pinned commit plus a scan is the minimum for third-party entries.
8. **Formal evals are rare outside the biggest programs.** Block, Stripe, AutoScout24 and Spotify describe no formal skill evals. Uber, NVIDIA, Vercel and Intercom (for its most-used skills) do. For one developer, evals belong on own skills and on the few skills used heavily, not on every reference.

---

## 2. Techniques and tools

Ranked by value for one developer maintaining a personal catalogue of references plus three own skills.

### ADOPT AS-IS (existing tool, no new code)

| Rank | Tool | Link | What to use it for | Honest cost |
| --- | --- | --- | --- | --- |
| 1 | `skills-lock.json` v2, `install --frozen-lockfile`, `skills check` / `update` | https://github.com/vercel-labs/skills | It is already the installer. Commit the lock file in each project that installs domain skills, so a restore fetches the pinned commit and hash. Run `npx skills check` to see upstream drift. Set `DISABLE_TELEMETRY=1` if identifiers should not leave the machine. | Nearly free. |
| 2 | skills.sh security audits (Gen, Socket, Snyk) | https://vercel.com/changelog/automated-security-audits-now-available-for-skills-sh | Free per-skill verdicts, shown by the CLI before install since skills@1.4.0. Read all three, and treat any Fail as "review by hand", not as an average. Several shortlisted skills below have a Snyk Fail. | Free. Does not cover private or own skills. |
| 3 | `/skill-doctor`, `skillOverrides`, listing budget | https://code.claude.com/docs/en/skills | `/skill-doctor` reports context cost and usage and flags skills that were never invoked, so it is a free first usage report. `skillOverrides` (`on`, `name-only`, `off`) maps onto tiers and gives a quick "without" arm for local A/B runs. | Free, built in. Claude Code only. |
| 4 | Anthropic `skill-creator` plugin | https://github.com/anthropics/skills/tree/main/skills/skill-creator | Authoring-time eval loop for own skills: `evals/evals.json`, with-skill and without-skill runs, blind A/B between versions, description tuning. Worth a catalogue entry (meta, core, `skill-creator@claude-plugins-official`). | Model spend per run. Run it when editing a skill, not on every commit. |
| 5 | `claude plugin validate` | https://code.claude.com/docs/en/plugin-evals | Finds SKILL.md frontmatter that fails to parse. Malformed YAML silently drops the description. Run on `skills/` in CI. | Free, seconds. |
| 6 | NVIDIA SkillSpector, static mode | https://github.com/NVIDIA/SkillSpector | Scan own skills and each referenced upstream at its pinned commit (Git URL mode). `--no-llm` keeps it free and deterministic. SARIF output fits GitHub code scanning. | Low. LLM mode needs a provider key. |
| 7 | `claude plugin eval` | https://code.claude.com/docs/en/plugin-evals | Headless CI regression gate. Exits non-zero below threshold, and a `tool_used: Skill` grader measures trigger rate. Each case runs 3 times with and 3 times without the plugin. | Real model spend per CI run. Its case format is not interchangeable with skill-creator's `evals.json`, so pick one as canonical. Overkill until the own skills have stable eval sets. |
| 8 | promptfoo skill tests | https://www.promptfoo.dev/docs/guides/test-agent-skills/ | `skill-used` / `not-skill-used` assertions across Claude Agent SDK, Codex and OpenCode. The documented route if the Codex and OpenCode installs ever need evals. | Overkill today. Claude-only work is covered by ranks 4 and 7. |
| 9 | Cisco AI Defense skill-scanner | https://github.com/cisco-ai-defense/skill-scanner | Second-opinion scanner with a pre-commit hook. It publishes its own recall and false-positive numbers, which show why one green check proves little: rules alone catch 7.7% at HIGH. | Optional. Add only if own skills start shipping scripts. |
| 10 | NVIDIA SkillEvaluator | https://developer.nvidia.com/blog/evaluating-ai-agent-skill-performance-with-nvidia-skillevaluator/ | Full three-tier evaluator. Its negative-case generator is the useful idea to borrow. | Overkill for three own skills. Tier 3 needs Docker sandboxes per agent. |

Not recommended now:

- **skillshare** (https://github.com/runkids/skillshare). It is a second source of truth next to vercel skills. Borrow its per-tool filtering and dashboard ideas only.
- **rulesync** (https://github.com/dyoshikawa/rulesync). Only needed if rules, not skills, must be fanned out to many tools.
- **Tessl Registry** (https://tessl.io/registry). Useful as a second opinion on a public skill's measured impact, not as a dependency.
- **snyk agent-scan** (https://github.com/snyk/agent-scan). Run it occasionally, in a sandbox. Its output is marked experimental, it can start stdio MCP servers, and free use needs `SNYK_TOKEN`.
- **A custom cross-agent installer ("aifx").** The vercel skills CLI already supports Claude Code, Codex, Cursor, OpenCode and many more agents (https://github.com/vercel-labs/skills). Building another installer is the clearest piece of overkill in the Uber-derived plan.

### ADD TO REPO (techniques to implement in agent-skills)

| Rank | What | Concretely | Source |
| --- | --- | --- | --- |
| 1 | Pin and audit fields per third-party entry | Add `pin` (40-char upstream commit SHA) and `audit` (the skills.sh `/security/{snyk,socket,agent-trust-hub}` URLs) to `catalog.json` entries. Add `node scripts/catalog.mjs drift`, which compares `pin` with upstream HEAD via `gh api repos/<source>/commits/HEAD` and lists entries to re-review. "verified" then means a reviewed commit, not just a date. | https://github.com/vercel-labs/skills, https://www.sanity.io/blog/skills-are-how-your-company-works, https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/ |
| 2 | Catalogue linter as a required check | `node scripts/catalog.mjs lint`: valid JSON schema, unique `name`, `category` exists, `tier` in always/core/domain, `type` matches the fields present (`skill` vs `plugin`+`marketplace`), `verified` no older than 90 days, third-party entries have `pin`. For own skills: SKILL.md under 500 lines, spec-valid name, description at most 1024 characters with the key use case first. Also run `skills-ref validate skills/*` and `claude plugin validate skills/`. Wire into `.github/workflows/lint.yml`. | https://tech.autoscout24.com/blog/posts/designing-a-coding-agent-skills-marketplace/, https://github.com/agentskills/agentskills/tree/main/skills-ref, https://code.claude.com/docs/en/skills |
| 3 | Usage telemetry from a hook | `hooks/skill-usage.mjs` as a SessionEnd hook. It reads `transcript_path`, finds `Skill` tool_use entries and appends `{date, agent, skill, session}` to a local JSONL outside the repo. Add `scripts/usage-report.mjs` to join counts with `papercuts.md` (friction per invocation) and list never-used skills. Test whether PreToolUse fires for the Skill tool before relying on it; the hooks reference does not confirm it. Optional later: point Claude Code OpenTelemetry at a local collector and group cost by `skill.name`. | https://code.claude.com/docs/en/monitoring-usage, https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/ |
| 4 | Eval sets for the three own skills | `skills/<name>/evals/evals.json` in the agentskills.io format, so skill-creator reads it. Start with about 10 cases per skill, not Uber's full mix. Add a trigger set of about 20 queries (8-10 should trigger, 8-10 near misses that belong to sibling skills, e.g. ui-upgrade vs impeccable vs frontend-design), 3 runs each, 0.5 threshold. Snapshot the old skill before each edit and compare. | https://agentskills.io/skill-creation/evaluating-skills, https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/ |
| 5 | Retire-on-zero-lift rule | After a model upgrade, re-run the no-skill baseline on own skills and on core-tier references used heavily. Demote or drop a skill whose lift is about zero. Record the decision in the entry. | https://langfuse.com/blog/2026-12-01-how-to-evaluate-an-agent-skill |
| 6 | Gotchas sections from papercuts | Each own SKILL.md gets a `## Gotchas` section, fed from `papercuts.md` entries. This is the cheapest quality gain Anthropic reports. | https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/ |
| 7 | Repo AGENTS.md | `AGENTS.md` holding the add-a-skill checklist, tier rules and the always / ask first / never boundaries (e.g. never copy upstream content, never add an entry without a pin). `CLAUDE.md` points to it. | https://agents.md/, https://blog.github.com/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/ |
| 8 | Generated marketplace.json | `node scripts/catalog.mjs render --marketplace` writes `.claude-plugin/marketplace.json`, with each upstream as a `git-subdir` or `github` source pinned to `sha`. This gives `claude plugin marketplace add HaroonTaufiq/agent-skills` while keeping references, not copies. Only worth doing if `scripts/bootstrap.sh` becomes painful. | https://code.claude.com/docs/en/plugin-marketplaces |
| 9 | Missing-skill classifier | Extend log-papercut with an optional SessionEnd hook that asks a small model to tag gaps (missing_skill, wrong_info) and appends them to `papercuts.md`. | https://ideas.fin.ai/p/how-we-use-claude-code-today-at-intercom |

Ranks 1-3 are an afternoon each and pay off immediately. Ranks 4-6 matter once the
own skills change often. Ranks 8-9 are nice to have. Rank 9 adds a model call to every
session, which is hard to justify for one person.

### SEPARATE APP

| Rank | App | Why separate | MVP |
| --- | --- | --- | --- |
| 1 | Local skills dashboard (usage, lift, audit, drift) | It has a runtime and private data: usage logs, session IDs and eval outputs should not be committed to a catalogue repo that agents read and that may be shared. It also changes on a different schedule from the catalogue. The column model comes from Tessl (score, impact multiplier, Snyk rating, review date; https://tessl.io/registry), and skillshare shows a working desktop dashboard (https://github.com/runkids/skillshare). | One page reading four inputs: the usage JSONL (ADD rank 3), `catalog.json`, each own skill's `benchmark.json`, and the `drift` output. Per skill it shows invocations over 30 days, last used, never-invoked flag, with/without lift, worst audit verdict, and pin behind upstream (yes or no). No server needed: a script that renders static HTML on demand. |

Honest note: for one developer this does not need to be an app yet. Start with
`scripts/usage-report.mjs` printing a table. Move it out into its own app after a few
months of usage data, or if a second agent or person starts using the catalogue.
Nothing else in the research justifies a separate app. A cross-agent installer and a
skills CMS are both overkill here.

---

## 3. Backend and system-design skill shortlist

Tier default is domain (install in the project when needed). Core only where the skill
would be used most weeks. Quality is the rating from the verification pass. Install
counts and audit verdicts are from each skill's skills.sh page as noted.

### Backend

| Name | Source | Skill / plugin | Type | Quality | Last commit | License | Use when | Tier | Link |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| webhook-handler-patterns | hookdeck/webhook-skills | webhook-handler-patterns | agent-skill | strong (Snyk Fail on skills.sh: read before adopting) | 2026-11-13 (skill) | MIT | Writing or reviewing a webhook route: verify signature first, idempotency, retries, out-of-order and replayed events | domain | https://github.com/hookdeck/webhook-skills/tree/main/skills/webhook-handler-patterns |
| sentry | getsentry/plugin-claude | sentry@claude-plugins-official | claude-plugin | strong | 2026-12-01 | MIT (repo), Apache-2.0 per skill | Adding Sentry instrumentation, cron monitors, or debugging a Sentry issue end to end | domain | https://github.com/getsentry/plugin-claude |
| upstash | upstash/skills | upstash@upstash | claude-plugin | strong (Snyk Fail on qstash-js) | 2026-12-04 | MIT | Rate limiting with @upstash/ratelimit, Upstash Redis caching, QStash or Upstash Workflow background work | domain | https://github.com/upstash/skills |
| redis-best-practices | upstash/skills | redis-best-practices | agent-skill | strong (Snyk Warn) | 2026-11-20 | MIT | Reviewing Redis key design, TTL and eviction, batching, on any Redis engine | domain | https://github.com/upstash/skills/tree/main/skills/redis-best-practices |
| redis-development | redis/agent-skills | redis-development@claude-plugins-official | claude-plugin | strong (also bundles vendor Iris skills) | 2026-11-05 | MIT | Redis data modelling and latency triage with TCP clients. Prefer the Upstash skills for HTTP Upstash | domain | https://github.com/redis/agent-skills |
| api-design-principles | wshobson/agents | api-design-principles | agent-skill | ok to strong (generic; all audits pass) | 2026-05-22 | MIT | Designing a REST endpoint or webhook payload, reviewing error format, pagination, versioning | domain | https://github.com/wshobson/agents/tree/main/plugins/backend-development/skills/api-design-principles |
| vercel | vercel/vercel-plugin | vercel@claude-plugins-official | claude-plugin | ok (some skills over 1,000 lines) | 2026-12-04 | LICENSE present, GitHub reports NOASSERTION | Changing Vercel cron schedules, function duration or memory, @vercel/otel tracing | domain | https://github.com/vercel/vercel-plugin |
| otel-instrumentation | dash0hq/agent-skills | otel-instrumentation | agent-skill | ok (Socket Warn, Snyk Fail) | 2026-11-23 | Apache-2.0 | Adding custom OpenTelemetry spans or metrics, choosing semantic-convention names | domain | https://github.com/dash0hq/agent-skills/tree/main/skills/otel-instrumentation |
| vitest | antfu/skills | vitest | agent-skill | strong (all audits pass, 50.7K installs) | 2026-10-23 | MIT | Writing or debugging Vitest tests, mocks, fixtures, coverage | core (Vitest work happens most weeks) | https://github.com/antfu/skills/tree/main/skills/vitest |
| property-based-testing | trailofbits/skills | property-based-testing | agent-skill | strong (all audits pass) | 2026-08-17 | CC-BY-SA-4.0 | Testing pure mappers, parsers, serializers and money calculations with fast-check | domain | https://github.com/trailofbits/skills/tree/main/plugins/property-based-testing |
| security-review | getsentry/skills | security-review | agent-skill | ok (Socket Fail; framed for Sentry employees) | 2026-10-19 | Apache-2.0 | Second-opinion security review of a backend branch, authz paths. Keep only if an A/B beats cloudflare security-audit | domain | https://github.com/getsentry/skills/tree/main/skills/security-review |
| tRPC skills (not in JSON) | trpc/trpc | `@trpc/server#trpc-router`, `#middlewares`, `#auth`, ... | TanStack Intent (npm-bundled) | strong | 2026-12-04 (repo) | MIT | tRPC procedures, middleware, error formatting, server-side calls | domain | https://github.com/trpc/trpc/blob/main/www/v11/docs/skills.md |

Notes:

- vitest and property-based-testing go in the existing `workflow` category; security-review goes in `security`.
- tRPC skills are left out of the JSON on purpose. They ship inside `@trpc/server` 11.36.x and load with `npx @tanstack/intent`, not `npx skills add`, so the catalogue would need a new `type`. They also need a tRPC upgrade first: an older 11.x has no `skills/` directory.

### System design

| Name | Source | Skill | Type | Quality | Last commit | License | Use when | Tier | Link |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| system-design | wondelai/skills | system-design | agent-skill | strong (7.3K installs) | 2026-06-30 (skill) | MIT | New subsystem, "will this scale", capacity planning, adding a cache, rate limiter or queue | domain | https://github.com/wondelai/skills/blob/main/system-design/SKILL.md |
| ddia-systems | wondelai/skills | ddia-systems | agent-skill | strong (6.2K installs) | 2026-08-09 | MIT | Isolation levels, consistency vs availability, outbox and event streams, choosing a data store | domain | https://github.com/wondelai/skills/blob/main/plugins/systems-architecture/skills/ddia-systems/SKILL.md |
| documentation-and-adrs | addyosmani/agent-skills | documentation-and-adrs | agent-skill | strong (88.2K installs) | 2026-12-02 | MIT | Recording a design decision as an ADR, or checking docs and ADRs still match the code | domain | https://github.com/addyosmani/agent-skills/blob/main/skills/documentation-and-adrs/SKILL.md |
| security-threat-model | openai/skills | security-threat-model | agent-skill | strong (10.2K installs) | 2026-02-02 | Apache-2.0 (per-skill LICENSE.txt) | Threat modelling a design: trust boundaries, abuse paths, mitigations for a new endpoint, auth flow or integration | domain | https://github.com/openai/skills/blob/main/skills/.curated/security-threat-model/SKILL.md |
| contract-first | affaan-m/ECC | contract-first | agent-skill | ok (5.7K installs; very large general repo) | 2026-09-27 | MIT | Keeping an API, webhook or event payload in sync between producer and consumer with one schema | domain | https://github.com/affaan-m/ECC/blob/main/skills/contract-first/SKILL.md |
| c4-architecture | softaworks/agent-toolkit | c4-architecture | agent-skill | ok (repo last pushed 2026-03-05) | 2026-01-18 | MIT | Architecture, system-context or container diagrams in Mermaid | domain | https://github.com/softaworks/agent-toolkit/blob/main/skills/c4-architecture/SKILL.md |

Left out of the JSON, with reasons:

- **architecture-decision-records** (wshobson/agents, strong, https://github.com/wshobson/agents/blob/main/plugins/documentation-generation/skills/architecture-decision-records/SKILL.md). It overlaps documentation-and-adrs. Two ADR skills would compete for the same prompts (Langfuse's coexistence regression). Choose one; documentation-and-adrs adds drift detection.
- **system-design-skills** (proyecto26, ok, https://github.com/proyecto26/system-design-skills/blob/main/skills/system-design/SKILL.md). Same name and same job as wondelai system-design, with far less adoption (552 installs). Its layout (sub-skills plus an `evals/` folder) is worth reading as a model.
- **release-it** (wondelai/skills, `plugins/systems-architecture/skills/release-it/SKILL.md`, confirmed to exist). Circuit breakers, timeouts and retries. It was not rated in the verification pass, so it is a candidate to check next, not a recommendation.
- **technical-design-doc-creator / create-rfc / create-adr** (tech-leads-club, rated weak, https://github.com/tech-leads-club/agent-skills). The TDD SKILL.md is 1,484 lines, installs are low and licensing is mixed.

---

## 4. Proposed catalog entries

Same shape as the existing `catalog.json` entries. Not added: review first, then pin a
commit per ADD rank 1.

```json
[
  {"name": "webhook-handler-patterns", "category": "backend", "tier": "domain", "type": "agent-skill", "source": "hookdeck/webhook-skills", "skill": "webhook-handler-patterns", "use_when": "Writing or reviewing a webhook route handler: signature verification first, idempotency, retries, out-of-order and replayed events.", "verified": "2026-12-04"},
  {"name": "sentry", "category": "backend", "tier": "domain", "type": "claude-plugin", "source": "getsentry/plugin-claude", "plugin": "sentry@claude-plugins-official", "marketplace": "anthropics/claude-plugins-official", "use_when": "Adding or fixing Sentry instrumentation and cron monitors, or debugging a Sentry issue end to end.", "verified": "2026-12-04"},
  {"name": "upstash", "category": "backend", "tier": "domain", "type": "claude-plugin", "source": "upstash/skills", "plugin": "upstash@upstash", "marketplace": "upstash/skills", "use_when": "Rate limiting an endpoint, caching with Upstash Redis, or moving background work to QStash or Upstash Workflow.", "verified": "2026-12-04"},
  {"name": "redis-best-practices", "category": "backend", "tier": "domain", "type": "agent-skill", "source": "upstash/skills", "skill": "redis-best-practices", "use_when": "Reviewing Redis key design, TTL and eviction choices, batching, or Redis performance on any engine.", "verified": "2026-12-04"},
  {"name": "redis-development", "category": "backend", "tier": "domain", "type": "claude-plugin", "source": "redis/agent-skills", "plugin": "redis-development@claude-plugins-official", "marketplace": "anthropics/claude-plugins-official", "use_when": "Redis data-structure choice, key naming, connection pooling and latency triage with TCP Redis clients.", "verified": "2026-12-04"},
  {"name": "api-design-principles", "category": "backend", "tier": "domain", "type": "agent-skill", "source": "wshobson/agents", "skill": "api-design-principles", "use_when": "Designing a new REST endpoint or webhook payload, or reviewing error format, pagination and versioning.", "verified": "2026-12-04"},
  {"name": "vercel", "category": "backend", "tier": "domain", "type": "claude-plugin", "source": "vercel/vercel-plugin", "plugin": "vercel@claude-plugins-official", "marketplace": "anthropics/claude-plugins-official", "use_when": "Changing Vercel cron schedules, function duration or memory, or adding @vercel/otel tracing.", "verified": "2026-12-04"},
  {"name": "otel-instrumentation", "category": "backend", "tier": "domain", "type": "agent-skill", "source": "dash0hq/agent-skills", "skill": "otel-instrumentation", "use_when": "Adding custom OpenTelemetry spans or metrics, or choosing semantic-convention attribute names.", "verified": "2026-12-04"},
  {"name": "vitest", "category": "workflow", "tier": "core", "type": "agent-skill", "source": "antfu/skills", "skill": "vitest", "use_when": "Writing or debugging Vitest tests, mocks, fixtures or coverage configuration.", "verified": "2026-12-04"},
  {"name": "property-based-testing", "category": "workflow", "tier": "domain", "type": "agent-skill", "source": "trailofbits/skills", "skill": "property-based-testing", "use_when": "Testing pure functions with invariants (mappers, parsers, serializers, money calculations) using fast-check.", "verified": "2026-12-04"},
  {"name": "security-review", "category": "security", "tier": "domain", "type": "agent-skill", "source": "getsentry/skills", "skill": "security-review", "use_when": "Second-opinion security review of a backend branch, especially authentication and authorization paths.", "verified": "2026-12-04"},
  {"name": "system-design", "category": "system-design", "tier": "domain", "type": "agent-skill", "source": "wondelai/skills", "skill": "system-design", "use_when": "Designing a new subsystem or asking whether it will scale: capacity estimates, caching, queues, rate limiters.", "verified": "2026-12-04"},
  {"name": "ddia-systems", "category": "system-design", "tier": "domain", "type": "agent-skill", "source": "wondelai/skills", "skill": "ddia-systems", "use_when": "Data-layer trade-offs: isolation levels, consistency vs availability, replication, outbox and event streams.", "verified": "2026-12-04"},
  {"name": "documentation-and-adrs", "category": "system-design", "tier": "domain", "type": "agent-skill", "source": "addyosmani/agent-skills", "skill": "documentation-and-adrs", "use_when": "Recording a design decision as an ADR, or checking whether docs and ADRs still match the code.", "verified": "2026-12-04"},
  {"name": "security-threat-model", "category": "security", "tier": "domain", "type": "agent-skill", "source": "openai/skills", "skill": "security-threat-model", "use_when": "Threat modelling a feature design: trust boundaries, assets, abuse paths and mitigations.", "verified": "2026-12-04"},
  {"name": "contract-first", "category": "system-design", "tier": "domain", "type": "agent-skill", "source": "affaan-m/ECC", "skill": "contract-first", "use_when": "Keeping an API, webhook or event payload in sync between producer and consumer with one machine-checked schema.", "verified": "2026-12-04"},
  {"name": "c4-architecture", "category": "system-design", "tier": "domain", "type": "agent-skill", "source": "softaworks/agent-toolkit", "skill": "c4-architecture", "use_when": "Drawing architecture, system-context or container diagrams in Mermaid.", "verified": "2026-12-04"}
]
```
