#!/usr/bin/env bash
# Requests every component docs page from the running dev server; prints failures.
cd "$(dirname "$0")/.."
port="${PORT:-3010}"
fail=0
for f in apps/www/content/docs/components/*.mdx; do
  n=$(basename "$f" .mdx)
  code=$(curl -s -o /tmp/check-docs.html -w '%{http_code}' --max-time 120 "http://localhost:$port/docs/components/$n")
  if [ "$code" != "200" ]; then
    fail=1
    echo "$n $code"
    grep -oE 'components/[a-z-]+\.mdx[^"]{0,200}' /tmp/check-docs.html | head -1
  fi
done
[ "$fail" = "0" ] && echo "ALL_200"
exit $fail
