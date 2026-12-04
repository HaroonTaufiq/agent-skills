# agent-skills

My personal dev skills stack: one catalogue of every skill I use, sorted by category, that any
coding agent can search and install from, on any machine.

- **Open format.** Own skills follow the [Agent Skills spec](https://agentskills.io/specification),
  so they work in Claude Code, Codex, Cursor, Gemini CLI, OpenCode and the rest.
- **References, not copies.** Third-party skills are stored as `owner/repo` + skill name and
  installed from upstream, so they stay current with no forks to maintain.
- **Tiers keep context small.** Every installed skill costs context in every session, so only
  `always` and `core` are installed globally; `domain` skills are installed per project when needed.

Browse it: open [`catalog.html`](catalog.html) in a browser (search, filters, copy buttons), or
read [`CATALOG.md`](CATALOG.md).

## New machine

```bash
git clone git@github.com:HaroonTaufiq/agent-skills.git ~/agent-skills
~/agent-skills/scripts/bootstrap.sh                    # Claude Code
~/agent-skills/scripts/bootstrap.sh claude-code,codex  # several agents
```

Needs Node 22+, and the `claude` CLI for plugin entries. It installs the `always` + `core` tiers
and records the clone's path in `~/.agents/agent-skills.json`, which the `skill-catalog` skill
reads.

## Using it from an agent

Ask "which skill should I use for a Postgres migration?" The `skill-catalog` skill searches the
catalogue and gives the install command for anything not yet installed. Or from a shell:

```bash
node scripts/catalog.mjs search postgres
node scripts/catalog.mjs cmd supabase-postgres-best-practices
```

## Adding a skill

Ask an agent "add <repo> to my catalogue under <category>", or by hand:

1. Add an entry to `catalog.json` (fields: `name`, `category`, `tier`, `type`, `source`, `skill`
   or `plugin` + `marketplace`, `use_when`, `verified`).
2. `node scripts/catalog.mjs check --remote` confirms the upstream source exists.
3. `node scripts/catalog.mjs render` regenerates `CATALOG.md`, `catalog.html` and the snapshot.
4. Commit.

| Tier | Meaning | Installed |
| --- | --- | --- |
| `always` | Every machine, every agent | Globally by bootstrap |
| `core` | Used most weeks | Globally by bootstrap |
| `domain` | When a project or task needs it | `npx skills add …` inside the project |

## Layout

```
catalog.json          the catalogue (edit this)
CATALOG.md            generated
catalog.html          generated, self-contained browser
scripts/catalog.mjs   render · check · search · cmd · install (no dependencies)
scripts/bootstrap.sh  new-machine setup
skills/               only skills I author
  skill-catalog/      always: answers "which skill for X?", adds entries
  log-papercut/       always: agents log friction to papercuts.md
  ui-upgrade/         core: frontend audit/upgrade working agreement
papercuts.md          friction log; review it to fix skills
```

Own skills are kept short (SKILL.md under 500 lines; detail in `references/`), with numbered
steps that each end in a check, and an error-recovery table. That structure, the tiers, the
discovery skill and the papercut log follow Uber's
[write-up on agent skills at scale](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/).
