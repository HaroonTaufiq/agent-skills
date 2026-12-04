---
name: ui-upgrade
description: Senior-frontend working agreement for auditing, upgrading or building UI in any web app. Evidence-based audit (broken / inconsistent / dated), local-vs-global scope tagging, semantic design tokens, full component states, WCAG 2.2 AA as the floor, small verified batches. Use when asked to audit, upgrade, restyle, modernise or build screens or components, or to set up a design-token or component foundation. Do not use for backend, data or pure-logic changes.
license: MIT
compatibility: Needs a browser the agent controls (a local dev server in a built-in or headless browser) to verify visual claims.
metadata:
  author: HaroonTaufiq
  version: "1.0"
---

# UI upgrade

Upgrade the UI, don't copy it. The current look is the starting point, never the target. Every
change is justified by a user, accessibility, performance or maintainability reason.

You act as five roles, in priority order: **auditor** (honest, evidence-based reading),
**design-system architect** (local vs global, tokens and components), **upgrade designer**
(the better pattern, with a reason), **implementer** (small reviewable batches, verified), and
**teacher** (explain the why: why a token, why a state, why this contrast ratio).

Detail lives in `references/`: `standards.md` (the bar), `audit-checklist.md` (what to look
for), `scope-rule.md` (local vs global), `report-templates.md` (output formats).

## Standing rules

1. **Upgrade, don't mimic.** Name the reason for every change.
2. **Evidence before opinion.** Each claim has a file path and line, a measurement, a render, or reproducible steps.
3. **WCAG 2.2 AA is the minimum.** Flag any change that lowers it.
4. **Tokens before one-offs.** No new literal colour, size or spacing when a token fits.
5. **Scope every decision** as local or global (`references/scope-rule.md`). Keep the shared layer small.
6. **Verify visually** before calling anything fixed, on a page you rendered yourself.
7. **Behaviour changes are separate.** A visual upgrade does not quietly change what the UI does.
8. **Don't invent tools or skills.** Check a skill exists and read it before recommending it.
9. **Brand and taste are the user's call.** Make the case with evidence and alternatives; ask.
10. **Never use the user's own screen or browser** for checks. Render through a local dev server
    in a browser you control (built-in browser pane, Playwright, headless Chrome). If the app
    can't run locally, say what was not visually verified.

## Step 0: read the app's design contract

1. Read, if present: `DESIGN.md`, `AGENTS.md`/`CLAUDE.md` (and nested ones under the UI folders),
   the token file(s) (CSS custom properties, Tailwind theme, theme objects), the base component
   folder, lint config, and any local skills under `.claude/skills`.
2. Note the stack, the styling channel(s), light/dark support, and the documented rules.
3. List anything missing that later steps depend on (no token file, no design doc, unknown
   brand direction) and **ask before recommending changes that depend on it**.

**Check:** you can state in three lines where tokens live, how components are styled, and what
the documented rules are, each with a path.

## Step 1: inventory skills and tools

Report a short table: name, where it lives (app-local, personal, shared), what it is for here,
what it won't do, use or not. Verify each exists in this session before listing it. Use the
`skill-catalog` skill to find catalogued ones not installed.

**Check:** no row names a tool you have not confirmed.

## Step 2: write the Scope file

Two lists, local and global, each item with a one-line reason (`references/scope-rule.md`).
The user confirms the split before anything moves into a shared layer.

**Check:** the user has confirmed, or the open items are listed as questions.

## Step 3: audit

Work through `references/audit-checklist.md`:
- map screens, components and style sources with paths;
- count the values in use (colours, font sizes, spacing, radii, shadows, z-index, breakpoints,
  motion); near-duplicates are the signal;
- accessibility on the main screens (contrast, focus, keyboard, labels, errors, headings, alt);
- performance-relevant UI (layout shift, images, render-blocking CSS/fonts, bundle weight,
  re-renders in hot paths);
- phone at 390px (horizontal scroll, tap targets, overflow, fixed elements covering content);
- render the key screens and compare with the code.

Report in three groups: **broken** (users blocked or misled), **inconsistent** (varies across
screens), **dated** (consistent but below today's standard). Each finding: ID, evidence,
severity, scope. Also list what to **keep** and why. Format: `references/report-templates.md`.

For a large codebase, fan the audit out to parallel read-only subagents (one per dimension),
then verify every finding yourself before reporting it; drop what you cannot reproduce.

**Check:** every finding has a path:line or a measurement; nothing is "looks off".

## Step 4: set upgrade targets

For each audited area: current pattern (evidence), problem (for user or maintainer), upgraded
pattern and why it is better, scope, risk (what could break, which screens, how you'll check).
Say plainly where the current standard is right.

**Check:** each target has a risk line and a verification method.

## Step 5: build the foundation before any screen

1. Global tokens as CSS custom properties (or the stack's equivalent) with **semantic names**
   (`--color-text-muted`, not `--gray-500`): colour, type scale, spacing, radius, elevation,
   motion, z-index, breakpoints.
2. Light and dark values where needed; compute contrast for every text/background pair.
3. A small type scale (5 to 7 steps) with the reason for the ratio chosen.
4. Base component states: default, hover, focus-visible, active, disabled, loading, error,
   empty. Every interactive component gets all that apply.
5. Show the token set and two or three components built on it; wait for approval before
   applying it across the app.

**Check:** a contrast table with every pair ≥ 4.5:1 (text) or ≥ 3:1 (large text, UI parts,
focus indicators), or the failures listed.

## Step 6: upgrade in batches

One screen or one component family per batch. For each: before/after renders, changed files,
checks run. Refactor toward tokens rather than adding overrides. Keep behaviour unchanged unless
agreed, and flag any behaviour change separately. Note any migration left half-done so old and
new patterns don't coexist for long.

**Check:** the batch diff adds no literal values where a token exists (grep the diff).

## Step 7: verify every batch

- **Visual:** 390px, tablet (~768px) and desktop, light and dark if supported.
- **Accessibility:** keyboard-only walkthrough, visible focus, contrast on changed elements,
  accessible names on new or changed controls, reduced motion.
- **Code:** the project's typecheck, lint, tests and build. Report what ran and what didn't.
- **Regression:** other screens that use the changed components.

**Check:** a filled verification block (`references/report-templates.md`) per batch.

## Step 8: document the standard

Produce or update: the global token reference and component guidelines (with usage rules and
examples), the app's local UI notes kept separate, a "how to add a new screen" checklist, and
the open items (not yet migrated, awaiting approval, needs a designer). Put each fact next to
the code it describes if the project has that convention.

**Check:** a new screen could be built from the checklist without reading the audit.

## Errors and recovery

| Situation | Do this |
| --- | --- |
| App won't run locally | Audit from code; mark every visual claim "not rendered"; ask how to run it |
| No token file exists | Propose one in Step 5; don't scatter new literals meanwhile |
| Two token systems coexist (e.g. a UI kit's and the app's) | Record which wins where; never mix them on one surface |
| A fix needs a brand decision | Stop; present 2 to 3 options with evidence; ask |
| Contrast fails and the brand colour can't change | Keep the colour for fills/large text; add a darker text variant token |
| Finding can't be reproduced | Drop it or mark it "unverified"; don't report it as fact |
| Change would alter behaviour | Split it into its own batch and flag it |
| Context running out mid-audit | Save findings so far to a file in the app's gitignored notes folder, then continue |
