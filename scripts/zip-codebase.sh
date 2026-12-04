#!/usr/bin/env bash
# Creates codebase.zip (gitignored) at the repo root for uploading to Claude. Excludes deps and build output.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -f codebase.zip
zip -rq codebase.zip . -x 'node_modules/*' '*/node_modules/*' '.git/*' '.next/*' '*/.next/*' '.turbo/*' '*/.turbo/*' \
  'test-results/*' 'playwright-report/*' 'apps/www/public/r/*' 'apps/www/.source/*' '*.zip' '*.DS_Store'
du -h codebase.zip
