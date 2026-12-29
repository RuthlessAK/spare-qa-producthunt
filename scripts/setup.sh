#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

command -v bun >/dev/null 2>&1 || {
  echo "Bun is required. Install it from https://bun.sh" >&2
  exit 1
}

printf '==> Installing API test dependencies\n'
(cd "$ROOT_DIR/api-tests" && bun install)

printf '==> Installing E2E dependencies and Chromium\n'
(cd "$ROOT_DIR/e2e" && bun install && bunx playwright install chromium)

cat <<'NEXT'

Setup complete.

Next steps:
  1. Copy api-tests/.env.example to api-tests/.env and set PRODUCTHUNT_TOKEN.
  2. Run API tests:  cd api-tests && bun test
  3. Run E2E tests:  cd e2e && bun run test

Note: Playwright E2E tests must be run with Playwright Test, not `bun test`.
NEXT
