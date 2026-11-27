#!/usr/bin/env bash
# Deploy edge functions to the production project from the committed code.
# Usage: scripts/deploy-functions.sh <function> [<function> ...]
# Reads SUPABASE_ACCESS_TOKEN from the environment, or from this repo's .env
# (never printed). Deploys what is committed at HEAD, not the working tree.
set -euo pipefail
[ "$#" -gt 0 ] || { echo "usage: $0 <function> [<function> ...]" >&2; exit 2; }
repo="$(cd "$(dirname "$0")/.." && pwd)"
ref="svrcvfzlwhnixzuxaccf"
if [ -z "${SUPABASE_ACCESS_TOKEN:-}" ] && [ -f "$repo/.env" ]; then
  SUPABASE_ACCESS_TOKEN="$(grep -m1 '^SUPABASE_ACCESS_TOKEN=' "$repo/.env" | cut -d= -f2- | tr -d "\"'\r")"
fi
[ -n "${SUPABASE_ACCESS_TOKEN:-}" ] || { echo "SUPABASE_ACCESS_TOKEN is not set and not in .env" >&2; exit 1; }
export SUPABASE_ACCESS_TOKEN
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
git -C "$repo" archive HEAD supabase/config.toml supabase/functions | tar -x -C "$stage"
cd "$stage"
echo "Deploying from commit $(git -C "$repo" rev-parse --short HEAD) to $ref"
for fn in "$@"; do
  supabase functions deploy "$fn" --project-ref "$ref" --use-api
done
