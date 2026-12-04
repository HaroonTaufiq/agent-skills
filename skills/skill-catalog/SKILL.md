---
name: skill-catalog
description: Look up which skill fits a task in the user's personal skills catalogue (database, backend, system design, design system, frontend, accessibility, security and more), and give the exact install command when it is catalogued but not installed. Also adds new skills to the catalogue. Use when the user asks "which skill for X", "do I have a skill for X", "add this skill to my catalogue", or when starting work in a category where a specialised skill may exist.
license: MIT
metadata:
  author: HaroonTaufiq
  version: "1.0"
---

# Skill catalogue

The user keeps one catalogue of every skill they use, as **references** to upstream sources
(`owner/repo` plus a skill name). Nothing in it is a copy. Answer from the catalogue rather than
guessing, and never invent an entry.

## Step 1: find the catalogue

1. Read `~/.agents/agent-skills.json`. If it exists, `home` is the local clone; the live
   catalogue is `<home>/catalog.json`.
2. If that file or the clone is missing, use this skill's snapshot: `references/catalog.json`
   next to this file. Say that it may be out of date.

**Check:** you have a parsed catalogue with `categories` and `skills`.

## Step 2: answer "which skill for X?"

1. With a clone: run `node <home>/scripts/catalog.mjs search <two or three words>`.
   Without one: filter `skills` yourself on `name`, `category`, `use_when`, `note`.
2. For each match, report the name, tier, what it is for (`use_when`), and whether it is
   already available in this session (it appears in your skill list).
3. If it is not available, give the install command, do not run it:
   - `agent-skill`, tier `domain`: `npx skills add <source> --skill <skill>` (in the project)
   - `agent-skill`, tier `always`/`core`: add `-g`
   - `claude-plugin` in Claude Code: `claude plugin marketplace add <marketplace> && claude plugin install <plugin>`
   - `claude-plugin` in another agent: the entry's `other_agents` line, if any
   - `cli`: the entry's `install` line
   Or run `node <home>/scripts/catalog.mjs cmd <name>`.
4. If nothing matches, say so, then suggest the `find-skills` skill (`npx skills find <query>`)
   to search the public directory.

**Check:** every skill you name exists in the catalogue, with its source.

## Step 3: add a skill (only when the user asks)

1. Confirm the source exists: `gh repo view <owner/repo>`, and for an Agent Skill that
   `<skill>/SKILL.md` is in the repo (`gh api repos/<owner/repo>/git/trees/HEAD?recursive=1`).
2. Pick an existing category (ask before creating a new one) and a tier:
   `always` = every machine; `core` = most weeks, global; `domain` = install per project.
   Default to `domain`; every global skill costs context in every session.
3. Append an entry to `<home>/catalog.json`:
   ```json
   {
     "name": "kebab-name", "category": "database", "tier": "domain",
     "type": "agent-skill", "source": "owner/repo", "skill": "skill-dir-name",
     "use_when": "One sentence: the task that should make an agent reach for it.",
     "verified": "YYYY-MM-DD"
   }
   ```
   Plugins use `"type": "claude-plugin"` with `plugin` (`name@marketplace`) and `marketplace`
   (`owner/repo`). Tools use `"type": "cli"` with `install`.
4. Run `node <home>/scripts/catalog.mjs check --remote`, then `render`.
5. Show the diff. Commit and push only if the user says so.

**Check:** `check --remote` prints ✓ and `CATALOG.md` lists the new entry.

## Errors and recovery

| Symptom | Cause | Do this |
| --- | --- | --- |
| `~/.agents/agent-skills.json` missing | Repo never bootstrapped on this machine | Use the snapshot; tell the user to run `scripts/bootstrap.sh` from a clone |
| `check --remote`: cannot read repo | Typo, renamed or private repo, or `gh` not signed in | `gh auth status`; search GitHub for the new name; never guess a source |
| `check --remote`: no `<skill>/SKILL.md` | Skill name differs from its folder | List the repo tree and use the folder name |
| `npx skills add` asks which agents | Not run with `-a` | Re-run with `-a claude-code` (or the user's agents) |
| `claude plugin install` fails: marketplace unknown | Marketplace not added | Run `claude plugin marketplace add <marketplace>` first |
| A catalogued skill misbehaves or its docs are wrong | Upstream changed | Use the `log-papercut` skill to record it |
