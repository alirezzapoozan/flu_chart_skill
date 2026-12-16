#!/bin/bash
# flu-flowchart: run the CLI (cli.ts) bundled with the flowchart editor's own source.
#   flu.sh check <file.mmd> | publish <file.mmd> [--title T] [--force] | json <file.mmd> <out.json>
# The bundle is rebuilt whenever cli.ts or the editor's source is newer than it.
set -euo pipefail
HERE="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
FE=/opt/pzorion-flow/frontend
OUT="$HERE/.build/cli.mjs"
mkdir -p "$HERE/.build"
if [ ! -f "$OUT" ] || [ -n "$(find "$HERE/cli.ts" "$FE/src" -newer "$OUT" -type f 2>/dev/null | head -1)" ]; then
  "$FE/node_modules/.bin/esbuild" "$HERE/cli.ts" --bundle --platform=node --format=esm --outfile="$OUT" --log-level=error \
    --alias:@xyflow/react="$FE/node_modules/@xyflow/react" --alias:@dagrejs/dagre="$FE/node_modules/@dagrejs/dagre"
fi
exec node "$OUT" "$@"
