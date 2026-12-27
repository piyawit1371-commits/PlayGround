#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# The hosting environment may already have started this project's server. Reuse
# it only when its served page and game script match this checkout; otherwise
# let the runtime launcher report the real startup error (for example, a port
# collision with an unrelated service).
port="${PORT:-${APP_PORT:-3000}}"
export PORT="$port"
probe_dir="$(mktemp -d)"
trap 'rm -rf "$probe_dir"' EXIT
if curl --fail --silent --show-error --max-time 2 "http://127.0.0.1:${port}/" -o "$probe_dir/index.html" 2>/dev/null \
  && cmp -s index.html "$probe_dir/index.html" \
  && curl --fail --silent --show-error --max-time 2 "http://127.0.0.1:${port}/game.js" -o "$probe_dir/game.js" 2>/dev/null \
  && cmp -s game.js "$probe_dir/game.js"; then
  printf 'Reusing existing project server on port %s.\n' "$port"
  exit 0
fi

/usr/bin/time -p node "${RUNTIME_DIR:?}/scripts/default-start.mjs"
