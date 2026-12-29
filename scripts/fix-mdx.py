#!/usr/bin/env python3
"""Escape text that MDX would parse as JS/JSX ({ } and lowercase <tags>) in docs pages.
Skips code fences, inline code and JSX component lines (<Capitalized ...>). Idempotent.
Usage: python3 scripts/fix-mdx.py [files...]  (default: all component docs)"""
import glob
import re
import sys

TICK = chr(96)


def fix_line(line):
    out = []
    for part in re.split("(" + TICK + "[^" + TICK + "]*" + TICK + ")", line):
        if not part.startswith(TICK):
            part = re.sub(r"(?<!\\)([{}])", r"\\\1", part)
            part = re.sub(r"<(?![A-Z/])", "&lt;", part)
            # Type generics (Promise<Slot[]>) and quoted placeholders ("<Name>") outside inline code.
            part = re.sub(r'(?<=[\w\]"])<', "&lt;", part)
            # Mid-line placeholders such as "on <Label>" that have no closing tag.
            part = re.sub(
                r"(?<=\s)<([A-Z]\w*)>",
                lambda m: m.group(0) if "</" + m.group(1) + ">" in line else "&lt;" + m.group(1) + ">",
                part,
            )
        out.append(part)
    return "".join(out)


def fix(path):
    lines, fence, front = open(path).read().split("\n"), False, 0
    for i, line in enumerate(lines):
        if line.startswith("---") and front < 2:
            front += 1
            continue
        if front < 2:
            continue
        if line.lstrip().startswith(TICK * 3):
            fence = not fence
            continue
        if fence or re.match(r"\s*</?[A-Z]", line):
            continue
        lines[i] = fix_line(line)
    open(path, "w").write("\n".join(lines))


for p in sys.argv[1:] or glob.glob("apps/www/content/docs/components/*.mdx"):
    fix(p)
