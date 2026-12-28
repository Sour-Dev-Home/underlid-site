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

# Without a tracked lock file there is nothing to freeze the install to.
step "lock files" git ls-files --error-unmatch -- site/pnpm-lock.yaml site/publish/pnpm-lock.yaml
step "install" pnpm --dir site install --frozen-lockfile --ignore-scripts
# Wrangler, which only a release uses. A lock file that can't be installed must show here and not after the approval.
step "install of what publishes" pnpm --dir site/publish install --frozen-lockfile --ignore-scripts
step "types" pnpm --dir site run typecheck
step "tests" pnpm --dir site run test
step "build" pnpm --dir site run build
