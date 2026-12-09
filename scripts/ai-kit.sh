#!/usr/bin/env bash
# Builds ai-kit.zip (gitignored) from the live repo files, so the kit never drifts.
set -euo pipefail
cd "$(dirname "$0")/.."
out=$(mktemp -d)/ai-kit
mkdir -p "$out"/{design,docs,reference/magnetic-button}
cp docs/ai-kit/{START.md,PROMPT.md,CATALOG.md,PROGRESS.md,CHECKLIST.md,UPGRADE-PROMPTS.md} "$out/"
cp packages/shared/src/{tokens.css,theme.css,motion.ts} packages/react/src/lib/utils.ts "$out/design/"
cp docs/{DEV.md,SPECS.md,COMPONENTS.md} "$out/docs/"
r=reference/magnetic-button
cp packages/react/src/landing/magnetic-button/{index.tsx,demo.tsx,meta.json} "$out/$r/"
cp apps/www/content/docs/components/magnetic-button.mdx "$out/$r/docs.mdx"
cp tests/magnetic-button.spec.ts "$out/$r/test.spec.ts"
python3 -c "import json;d=json.load(open('registry.json'));print(json.dumps([i for i in d['items'] if i['name']=='magnetic-button'][0],indent=2))" > "$out/$r/registry-entry.json"
rm -f ai-kit.zip
(cd "$(dirname "$out")" && zip -qr - ai-kit) > ai-kit.zip
echo "ai-kit.zip: $(unzip -l ai-kit.zip | tail -1)"
