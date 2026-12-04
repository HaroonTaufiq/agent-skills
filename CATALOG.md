# Skills catalogue

Generated from `catalog.json` by `node scripts/catalog.mjs render`. Do not edit by hand.
Browse it as a page: open `catalog.html`.

Tiers: **always** (every machine), **core** (most weeks, global), **domain** (install in the project when needed).

## meta

Finding, installing and improving skills

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [skill-catalog](https://github.com/HaroonTaufiq/agent-skills) | always | Asking which skill fits a task, or adding a skill to this catalogue. | `node scripts/catalog.mjs install  (own skill, installed from your clone)` |
| [log-papercut](https://github.com/HaroonTaufiq/agent-skills) | always | The agent hits friction: a skill, tool or doc that is wrong, broken or misleading. | `node scripts/catalog.mjs install  (own skill, installed from your clone)` |
| [find-skills](https://github.com/vercel-labs/skills) | always | Nothing in this catalogue fits; search the public skills.sh directory. | `npx skills add vercel-labs/skills --skill find-skills -g` |

## workflow

How the agent plans, debugs, reviews and ships

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [superpowers](https://github.com/obra/superpowers) | core | Brainstorming, writing plans, TDD, systematic debugging, code review, finishing a branch. | `claude plugin marketplace add anthropics/claude-plugins-official && claude plugin install superpowers@claude-plugins-official` |
| [vitest](https://github.com/antfu/skills) | core | Writing or debugging Vitest tests, mocks, fixtures or coverage configuration. | `npx skills add antfu/skills --skill vitest -g` |
| [property-based-testing](https://github.com/trailofbits/skills) | domain | Testing pure functions with invariants (mappers, parsers, serializers, money calculations) using fast-check. | `npx skills add trailofbits/skills --skill property-based-testing` |

## frontend-ui

Building and refining interfaces

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [ui-upgrade](https://github.com/HaroonTaufiq/agent-skills) | core | Auditing, upgrading or building UI in any app: evidence-based audit, local vs global scope, tokens, WCAG 2.2 AA, batch verification. | `node scripts/catalog.mjs install  (own skill, installed from your clone)` |
| [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | core | Before writing HTML/CSS/client JS patterns: dialogs, popovers, forms, container queries, CWV. | `npx skills add GoogleChrome/modern-web-guidance --skill modern-web-guidance -g` |
| [react-best-practices](https://github.com/vercel-labs/agent-skills) | domain | React / Next.js performance and patterns in a React codebase. | `npx skills add vercel-labs/agent-skills --skill react-best-practices` |

## design-system

Tokens, components, visual direction

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [impeccable](https://github.com/pbakaus/impeccable) | core | Design critique, audit, polish, typography, colour, motion; documenting a design system (DESIGN.md). | `claude plugin marketplace add pbakaus/impeccable && claude plugin install impeccable@impeccable` |
| [frontend-design](https://github.com/anthropics/claude-plugins-official) | domain | Choosing a NEW visual identity (greenfield or rebrand). Not for refining an existing brand. | `claude plugin marketplace add anthropics/claude-plugins-official && claude plugin install frontend-design@claude-plugins-official` |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills) | domain | Reviewing UI against a broad web interface guideline list. | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` |

## accessibility

WCAG checks and assistive-tech behaviour

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [a11y-debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp) | core | Checking a rendered page's accessibility tree, names, contrast and focus in Chrome. | `claude plugin marketplace add ChromeDevTools/chrome-devtools-mcp && claude plugin install chrome-devtools-mcp@chrome-devtools-plugins` |

## performance

Core Web Vitals, loading, runtime cost

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [debug-optimize-lcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | domain | Diagnosing slow Largest Contentful Paint with a Chrome performance trace. | `npx skills add ChromeDevTools/chrome-devtools-mcp --skill debug-optimize-lcp` |

## database

Schemas, SQL, Postgres, Supabase

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [supabase](https://github.com/supabase/agent-skills) | domain | Working with Supabase: auth, storage, edge functions, client setup, CLI. | `npx skills add supabase/agent-skills --skill supabase` |
| [supabase-postgres-best-practices](https://github.com/supabase/agent-skills) | domain | Writing or reviewing Postgres schemas, migrations, RLS policies and indexes. | `npx skills add supabase/agent-skills --skill supabase-postgres-best-practices` |

## backend

APIs, services, jobs, integrations

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [webhook-handler-patterns](https://github.com/hookdeck/webhook-skills) | domain | Writing or reviewing a webhook route handler: signature verification first, idempotency, retries, out-of-order and replayed events. | `npx skills add hookdeck/webhook-skills --skill webhook-handler-patterns` |
| [sentry](https://github.com/getsentry/plugin-claude) | domain | Adding or fixing Sentry instrumentation and cron monitors, or debugging a Sentry issue end to end. | `claude plugin marketplace add anthropics/claude-plugins-official && claude plugin install sentry@claude-plugins-official` |
| [upstash](https://github.com/upstash/skills) | domain | Rate limiting an endpoint, caching with Upstash Redis, or moving background work to QStash or Upstash Workflow. | `claude plugin marketplace add upstash/skills && claude plugin install upstash@upstash` |
| [redis-best-practices](https://github.com/upstash/skills) | domain | Reviewing Redis key design, TTL and eviction choices, batching, or Redis performance on any engine. | `npx skills add upstash/skills --skill redis-best-practices` |
| [redis-development](https://github.com/redis/agent-skills) | domain | Redis data-structure choice, key naming, connection pooling and latency triage with TCP Redis clients. | `claude plugin marketplace add anthropics/claude-plugins-official && claude plugin install redis-development@claude-plugins-official` |
| [api-design-principles](https://github.com/wshobson/agents) | domain | Designing a new REST endpoint or webhook payload, or reviewing error format, pagination and versioning. | `npx skills add wshobson/agents --skill api-design-principles` |
| [vercel](https://github.com/vercel/vercel-plugin) | domain | Changing Vercel cron schedules, function duration or memory, or adding @vercel/otel tracing. | `claude plugin marketplace add anthropics/claude-plugins-official && claude plugin install vercel@claude-plugins-official` |
| [otel-instrumentation](https://github.com/dash0hq/agent-skills) | domain | Adding custom OpenTelemetry spans or metrics, or choosing semantic-convention attribute names. | `npx skills add dash0hq/agent-skills --skill otel-instrumentation` |

## system-design

Architecture, trade-offs, scaling

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [system-design](https://github.com/wondelai/skills) | domain | Designing a new subsystem or asking whether it will scale: capacity estimates, caching, queues, rate limiters. | `npx skills add wondelai/skills --skill system-design` |
| [ddia-systems](https://github.com/wondelai/skills) | domain | Data-layer trade-offs: isolation levels, consistency vs availability, replication, outbox and event streams. | `npx skills add wondelai/skills --skill ddia-systems` |
| [documentation-and-adrs](https://github.com/addyosmani/agent-skills) | domain | Recording a design decision as an ADR, or checking whether docs and ADRs still match the code. | `npx skills add addyosmani/agent-skills --skill documentation-and-adrs` |
| [contract-first](https://github.com/affaan-m/ECC) | domain | Keeping an API, webhook or event payload in sync between producer and consumer with one machine-checked schema. | `npx skills add affaan-m/ECC --skill contract-first` |
| [c4-architecture](https://github.com/softaworks/agent-toolkit) | domain | Drawing architecture, system-context or container diagrams in Mermaid. | `npx skills add softaworks/agent-toolkit --skill c4-architecture` |

## codebase-understanding

Mapping and explaining large codebases

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [understand-anything](https://github.com/Egonex-AI/Understand-Anything) | domain | Onboarding to an unfamiliar codebase: interactive knowledge graph, guided tours, explanations. | `claude plugin marketplace add Egonex-AI/Understand-Anything && claude plugin install understand-anything@understand-anything` |
| [graphify](https://github.com/Graphify-Labs/graphify) | domain | Turning a folder of code, docs or papers into a queryable knowledge graph. | `npx skills add Graphify-Labs/graphify --skill graphify` |

## security

Security review and hardening

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [security-audit](https://github.com/cloudflare/security-audit-skill) | core | Security review of code or a change. | `npx skills add cloudflare/security-audit-skill --skill security-audit -g` |
| [security-review](https://github.com/getsentry/skills) | domain | Second-opinion security review of a backend branch, especially authentication and authorization paths. | `npx skills add getsentry/skills --skill security-review` |
| [security-threat-model](https://github.com/openai/skills) | domain | Threat modelling a feature design: trust boundaries, assets, abuse paths and mitigations. | `npx skills add openai/skills --skill security-threat-model` |

## docs-knowledge

Notes, docs, knowledge bases

| Skill | Tier | Use when | Install |
| --- | --- | --- | --- |
| [obsidian](https://github.com/kepano/obsidian-skills) | core | Reading or writing Obsidian notes, Bases, Canvas; clipping web pages to Markdown. | `claude plugin marketplace add kepano/obsidian-skills && claude plugin install obsidian@obsidian-skills` |
