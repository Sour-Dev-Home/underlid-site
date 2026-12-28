#!/usr/bin/env bash
# The one check, here and on GitHub: bash scripts/check.sh. Its last line is `check: passed` or `check: FAILED`.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
trap 'code=$?; if [ "$code" -eq 0 ]; then echo "check: passed"; else echo "check: FAILED"; fi' EXIT

step() {
  local name="$1"
  shift
  echo "== $name"
  "$@" || { echo "FAIL  $name"; exit 1; }
  echo "ok    $name"
}

# From inside the folder, not with `--dir`: Corepack takes the pinned version from the package.json where it is started, and
# elsewhere it downloads the newest pnpm.
pnpm_in() {
  (cd "$1" && shift && pnpm "$@")
}

# Without a tracked lock file there is nothing to freeze the install to.
step "lock files" git ls-files --error-unmatch -- site/pnpm-lock.yaml site/publish/pnpm-lock.yaml
step "install" pnpm_in site install --frozen-lockfile --ignore-scripts
# Wrangler, which only a release uses. A lock file that can't be installed must show here and not after the approval.
step "install of what publishes" pnpm_in site/publish install --frozen-lockfile --ignore-scripts
step "types" pnpm_in site run typecheck
step "tests" pnpm_in site run test
step "build" pnpm_in site run build
