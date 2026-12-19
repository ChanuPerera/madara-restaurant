#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. Keep it fast, deterministic and non-interactive: no
# watch modes, no prompts, nothing that rewrites files.
#
# This project has no test or lint setup; typecheck + the static-export build
# (which also prerenders every page from Firestore) are the checks.
set -euo pipefail

# A fresh worktree has no node_modules and no env file. .env.example holds only
# public Firebase web config (the build also has fallbacks for it).
[ -d node_modules ] || npm ci --prefer-offline --no-audit --no-fund
[ -f .env.local ] || cp .env.example .env.local

npx tsc --noEmit -p .
npm run build
