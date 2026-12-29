#!/usr/bin/env python3
"""Import NEW components from extracted AI Kit batch zips.

Usage: python3 -I scripts/import-kit.py <dir with one extracted folder per zip>

Copies only component folders the repo doesn't have yet (index/demo/meta), their tests,
docs pages and spec notes; adds registry entries and preview-map lines. Existing components
are never overwritten: compare and copy those by hand."""
import json, re, subprocess, sys
from pathlib import Path

S = Path(sys.argv[1])
R = Path(__file__).resolve().parent.parent
batches = [b for b in sorted(S.iterdir()) if b.is_dir()]
reg = json.loads((R / "registry.json").read_text())
by_name = {i["name"]: i for i in reg["items"]}

entries = {}
for b in batches:
    for f in list(b.rglob("registry-entries/*.json")) + list(b.rglob("registry-entry.json")):
        d = json.loads(f.read_text())
        for fl in d.get("files", []):
            entries[str(Path(fl["path"]).parent)] = d

new = {}
for b in batches:
    for idx in b.rglob("packages/react/src/**/index.tsx"):
        folder = idx.parent.relative_to(b).as_posix()
        if not (R / folder).exists():
            new[folder] = idx.parent

for folder, src in new.items():
    (R / folder).mkdir(parents=True, exist_ok=True)
    for name in ("index.tsx", "demo.tsx", "meta.json"):
        if (src / name).exists():
            (R / folder / name).write_bytes((src / name).read_bytes())

docs = {}
for b in batches:
    for f in b.rglob("tests/*.spec.ts"):
        if not (R / "tests" / f.name).exists():
            (R / "tests" / f.name).write_bytes(f.read_bytes())
    for f in b.rglob("*.mdx"):
        d = R / "apps/www/content/docs/components" / f.name
        if d.exists():
            continue
        d.write_bytes(f.read_bytes())
        m = re.search(r'ComponentPreview name="([^"]+)"', d.read_text())
        docs[m.group(1) if m else d.stem] = d
    for f in b.rglob("docs/**/*.md"):
        (R / "docs/ai-kit/specs").mkdir(parents=True, exist_ok=True)
        (R / "docs/ai-kit/specs" / f.name).write_bytes(f.read_bytes())

for name, d in docs.items():
    s = d.read_text()
    m = re.match(r"---\n(.*?)\n---\n", s, re.S)
    if m:  # quote front-matter values containing ": " so YAML parses them
        lines = []
        for line in m.group(1).split("\n"):
            k = re.match(r"^(title|description): (.*)$", line)
            if k and not k.group(2).startswith(('"', "'")) and (": " in k.group(2) or " #" in k.group(2)):
                line = f"{k.group(1)}: {json.dumps(k.group(2), ensure_ascii=False)}"
            lines.append(line)
        s = "---\n" + "\n".join(lines) + "\n---\n" + s[m.end():]
        if "<ComponentPreview" not in s:  # every page shows its live preview
            s = s.replace("\n---\n", f'\n---\n\n<ComponentPreview name="{name}" layout="full" copyAll />\n', 1)
    d.write_text(s)
if docs:
    subprocess.run([sys.executable, "-I", str(R / "scripts/fix-mdx.py"), *map(str, docs.values())], check=True)

pmap = R / "apps/www/components/component-preview.tsx"
s = pmap.read_text()
lines = []
for folder in new:
    e = entries.get(folder)
    if not e:
        print("NO REGISTRY ENTRY", folder)
        continue
    e.setdefault("registryDependencies", [])
    if "utils" not in e["registryDependencies"]:
        e["registryDependencies"].insert(0, "utils")
    if e["name"] in by_name:
        print("NAME CLASH", e["name"], folder)
        continue
    by_name[e["name"]] = e
    if e["name"] not in docs:
        print("NO DOCS PAGE FOR", e["name"])
    if f"'{e['name']}':" not in s:
        imp = folder.replace("packages/react/src/", "@repo/react/")
        lines.append(f"  '{e['name']}': dynamic(() => import('{imp}/demo')),\n")
reg["items"] = list(by_name.values())
(R / "registry.json").write_text(json.dumps(reg, indent=2) + "\n")
i = s.index("  'magnetic-button'")
pmap.write_text(s[:i] + "".join(lines) + s[i:])
print("imported", len(new), sorted(new), "preview", len(lines))
