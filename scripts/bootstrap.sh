#!/usr/bin/env bash
# Set up this skills stack on a machine.
#
#   git clone git@github.com:HaroonTaufiq/agent-skills.git ~/agent-skills
#   ~/agent-skills/scripts/bootstrap.sh                       # Claude Code, tiers always + core
#   ~/agent-skills/scripts/bootstrap.sh claude-code,codex     # more agents
#   TIERS=always ~/agent-skills/scripts/bootstrap.sh          # lighter machine
#
# Safe to re-run: already-installed skills are refreshed, already-added marketplaces are skipped.
set -euo pipefail

AGENTS="${1:-claude-code}"
TIERS="${TIERS:-always,core}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

command -v node >/dev/null || { echo "Node 22+ is required (https://nodejs.org)"; exit 1; }
major="$(node -p 'process.versions.node.split(".")[0]')"
[ "$major" -ge 22 ] || { echo "Node 22+ is required; found $(node --version)"; exit 1; }
command -v npx >/dev/null || { echo "npx is required (ships with Node)"; exit 1; }
if [[ ",$AGENTS," == *",claude-code,"* ]] && ! command -v claude >/dev/null; then
  echo "Claude Code CLI not found; plugin entries will fail. Install it or drop claude-code from the agent list."
  exit 1
fi

node "$HERE/scripts/catalog.mjs" check
node "$HERE/scripts/catalog.mjs" install --tiers "$TIERS" --agents "$AGENTS"

echo
echo "Done. Check with: npx skills list -g   (and /plugin in Claude Code)"
echo "Domain-tier skills are not installed globally; ask an agent \"which skill for <task>?\""
