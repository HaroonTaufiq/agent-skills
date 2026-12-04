#!/usr/bin/env node
// The one tool for this repo. No dependencies: Node 22+ and, for `check --remote`, the `gh` CLI.
//
//   node scripts/catalog.mjs render                     catalog.json -> CATALOG.md, catalog.html, skill-catalog snapshot
//   node scripts/catalog.mjs check [--remote]           validate entries; --remote also confirms every upstream source exists
//   node scripts/catalog.mjs search <words...>          entries matching all words (name, category, use_when, source)
//   node scripts/catalog.mjs cmd <name> [--project]     the install command for one entry
//   node scripts/catalog.mjs install --tiers always,core --agents claude-code[,codex] [--dry-run]
//
// Entries are REFERENCES to upstream sources. Nothing here copies a third-party skill.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CATALOG_PATH = join(ROOT, 'catalog.json')
const TIERS = ['always', 'core', 'domain']
const TYPES = ['agent-skill', 'claude-plugin', 'cli']

const load = () => JSON.parse(readFileSync(CATALOG_PATH, 'utf8'))

function installCommand(e, { project = false } = {}) {
  if (e.own) return `node scripts/catalog.mjs install  (own skill, installed from your clone)`
  if (e.type === 'agent-skill') {
    return `npx skills add ${e.source} --skill ${e.skill}${project ? '' : ' -g'}`
  }
  if (e.type === 'claude-plugin') {
    return `claude plugin marketplace add ${e.marketplace} && claude plugin install ${e.plugin}`
  }
  return e.install ?? '(see source README)'
}

// ---------- check ----------
function check({ remote }) {
  const cat = load()
  const errors = []
  const names = new Set()
  for (const e of cat.skills) {
    const where = `entry "${e.name ?? '?'}"`
    for (const f of ['name', 'category', 'tier', 'type', 'source', 'use_when', 'verified']) {
      if (!e[f]) errors.push(`${where}: missing ${f}`)
    }
    if (names.has(e.name)) errors.push(`${where}: duplicate name`)
    names.add(e.name)
    if (!cat.categories[e.category]) errors.push(`${where}: unknown category "${e.category}"`)
    if (!TIERS.includes(e.tier)) errors.push(`${where}: tier must be one of ${TIERS.join(', ')}`)
    if (!TYPES.includes(e.type)) errors.push(`${where}: type must be one of ${TYPES.join(', ')}`)
    if (e.type === 'agent-skill' && !e.skill) errors.push(`${where}: agent-skill needs "skill"`)
    if (e.type === 'claude-plugin' && !(e.plugin && e.marketplace)) errors.push(`${where}: claude-plugin needs "plugin" and "marketplace"`)
    if (e.type === 'cli' && !e.install) errors.push(`${where}: cli needs "install"`)
    if (!/^[\w.-]+\/[\w.-]+$/.test(e.source ?? '')) errors.push(`${where}: source must be owner/repo`)
    if (e.own && !existsSync(join(ROOT, 'skills', e.skill, 'SKILL.md'))) errors.push(`${where}: own skill has no skills/${e.skill}/SKILL.md`)
  }
  if (remote) {
    const trees = new Map()
    const tree = (repo) => {
      if (!trees.has(repo)) {
        try {
          const out = execFileSync('gh', ['api', `repos/${repo}/git/trees/HEAD?recursive=1`, '-q', '.tree[].path'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })
          trees.set(repo, out.split('\n'))
        } catch {
          trees.set(repo, null)
        }
      }
      return trees.get(repo)
    }
    for (const e of cat.skills) {
      if (e.own) continue
      const repos = [e.source, e.marketplace].filter(Boolean)
      for (const r of new Set(repos)) if (!tree(r)) errors.push(`entry "${e.name}": cannot read github.com/${r}`)
      if (e.type === 'agent-skill' && tree(e.source)) {
        const paths = tree(e.source)
        const found = paths.some((p) => p === `${e.skill}/SKILL.md` || p.endsWith(`/${e.skill}/SKILL.md`))
        if (!found) errors.push(`entry "${e.name}": no ${e.skill}/SKILL.md in ${e.source}`)
      }
    }
  }
  if (errors.length) {
    console.error(errors.map((x) => `✗ ${x}`).join('\n'))
    process.exit(1)
  }
  console.log(`✓ ${cat.skills.length} entries valid${remote ? ', all upstream sources reachable' : ''}`)
}

// ---------- search / cmd ----------
function search(words) {
  const cat = load()
  const q = words.map((w) => w.toLowerCase())
  const hits = cat.skills.filter((e) => {
    const hay = [e.name, e.category, cat.categories[e.category], e.use_when, e.source, e.note].join(' ').toLowerCase()
    return q.every((w) => hay.includes(w))
  })
  if (!hits.length) return console.log('No catalogue entry matches. Try fewer words, a category name, or the find-skills skill.')
  for (const e of hits) {
    console.log(`${e.name}  [${e.category} · ${e.tier}]\n  ${e.use_when}\n  install: ${installCommand(e, { project: e.tier === 'domain' })}\n`)
  }
}

function cmd(name, project) {
  const e = load().skills.find((x) => x.name === name)
  if (!e) {
    console.error(`No entry named "${name}"`)
    process.exit(1)
  }
  console.log(installCommand(e, { project }))
  if (e.other_agents) console.log(`# other agents: ${e.other_agents}`)
}

// ---------- install ----------
let _known
function knownMarketplaces() {
  if (_known) return _known
  _known = new Set()
  try {
    const out = execFileSync('claude', ['plugin', 'marketplace', 'list', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    for (const m of JSON.parse(out)) _known.add(m.name)
  } catch {
    // No claude CLI or an older one without --json: fall back to always adding.
  }
  return _known
}

function install({ tiers, agents, dryRun }) {
  const cat = load()
  const picked = cat.skills.filter((e) => tiers.includes(e.tier))
  const wantsClaude = agents.includes('claude-code')
  const nonClaude = agents.filter((a) => a !== 'claude-code')
  const steps = []
  for (const e of picked) {
    if (e.type === 'agent-skill') {
      // Own skills install from this clone: the repo is private, and a local path keeps it off the network.
      const from = e.own ? join(ROOT, 'skills', e.skill) : e.source
      const skillArgs = e.own ? [] : ['--skill', e.skill]
      steps.push(['npx', ['-y', 'skills', 'add', from, ...skillArgs, '-g', '-y', ...agents.flatMap((a) => ['-a', a])]])
    } else if (e.type === 'claude-plugin') {
      if (wantsClaude) {
        // A marketplace that is already registered (under any source URL) is skipped: re-adding it
        // fails when the existing entry uses a git URL, and can time out on large repos.
        const mkt = e.plugin.split('@')[1]
        if (!knownMarketplaces().has(mkt)) steps.push(['claude', ['plugin', 'marketplace', 'add', e.marketplace]])
        steps.push(['claude', ['plugin', 'install', e.plugin]])
      }
      if (nonClaude.length && e.other_agents) {
        const [bin, ...args] = e.other_agents.split(' ')
        steps.push([bin, [...args, '-y', ...nonClaude.flatMap((a) => ['-a', a])]])
      }
    } else {
      console.log(`# ${e.name}: install by hand -> ${e.install}`)
    }
  }
  for (const [bin, args] of steps) {
    console.log(`$ ${bin} ${args.join(' ')}`)
    if (dryRun) continue
    const r = spawnSync(bin, args, { stdio: 'inherit', env: { ...process.env, DO_NOT_TRACK: '1', DISABLE_TELEMETRY: '1' } })
    if (r.status !== 0) console.error(`  (exit ${r.status}; continuing — already-installed marketplaces exit non-zero)`)
  }
  const cfgDir = join(homedir(), '.agents')
  if (!dryRun) {
    mkdirSync(cfgDir, { recursive: true })
    writeFileSync(join(cfgDir, 'agent-skills.json'), JSON.stringify({ home: ROOT }, null, 2) + '\n')
    console.log(`\nRecorded this clone's location in ${join(cfgDir, 'agent-skills.json')}`)
  }
}

// ---------- render ----------

function render() {
  const cat = load()
  // 1. Markdown, grouped by category
  let md = `# Skills catalogue\n\nGenerated from \`catalog.json\` by \`node scripts/catalog.mjs render\`. Do not edit by hand.\nBrowse it as a page: open \`catalog.html\`.\n\nTiers: **always** (every machine), **core** (most weeks, global), **domain** (install in the project when needed).\n`
  for (const [cid, label] of Object.entries(cat.categories)) {
    const rows = cat.skills.filter((e) => e.category === cid)
    md += `\n## ${cid}\n\n${label}\n\n`
    if (!rows.length) {
      md += '_Nothing yet._\n'
      continue
    }
    md += '| Skill | Tier | Use when | Install |\n| --- | --- | --- | --- |\n'
    for (const e of rows) {
      md += `| [${e.name}](https://github.com/${e.source}) | ${e.tier} | ${e.use_when.replace(/\|/g, '\\|')} | \`${installCommand(e, { project: e.tier === 'domain' })}\` |\n`
    }
  }
  writeFileSync(join(ROOT, 'CATALOG.md'), md)

  // 2. Snapshot for the skill-catalog skill, so an installed copy can answer offline
  writeFileSync(join(ROOT, 'skills/skill-catalog/references/catalog.json'), JSON.stringify(cat, null, 2) + '\n')

  // 3. Self-contained HTML browser
  const data = cat.skills.map((e) => ({ ...e, cmd: installCommand(e, { project: e.tier === 'domain' }) }))
  const html = readFileSync(join(ROOT, 'scripts/catalog.template.html'), 'utf8')
    .replace('/*__DATA__*/null', JSON.stringify({ categories: cat.categories, skills: data }).replace(/</g, '\\u003c'))
  writeFileSync(join(ROOT, 'catalog.html'), html)
  console.log(`✓ wrote CATALOG.md, catalog.html and the skill-catalog snapshot (${cat.skills.length} entries)`)
}

// ---------- main ----------
const [command, ...rest] = process.argv.slice(2)
const flag = (n) => rest.includes(n)
const opt = (n, d) => {
  const i = rest.indexOf(n)
  return i >= 0 ? rest[i + 1] : d
}
switch (command) {
  case 'render':
    render()
    break
  case 'check':
    check({ remote: flag('--remote') })
    break
  case 'search':
    search(rest)
    break
  case 'cmd':
    cmd(rest[0], flag('--project'))
    break
  case 'install':
    install({
      tiers: opt('--tiers', 'always,core').split(','),
      agents: opt('--agents', 'claude-code').split(','),
      dryRun: flag('--dry-run'),
    })
    break
  default:
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 9).join('\n').replace(/^\/\/ ?/gm, ''))
}
