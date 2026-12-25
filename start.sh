#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATIC_DIR="$PROJECT_DIR/dist"
RUNTIME_DIR="${RUNTIME_DIR:-$PROJECT_DIR/.omgithub}"
PORT="${PORT:-3000}"
export RUNTIME_DIR PORT OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
export PROJECT_DIR

cd "$PROJECT_DIR"
/usr/bin/time -p mkdir -p "$STATIC_DIR" "$OPENCODE_WEB_DIR"

if [[ -f "$PROJECT_DIR/package.json" ]]; then
  if [[ -f "$PROJECT_DIR/package-lock.json" ]]; then
    /usr/bin/time -p npm ci --no-audit --no-fund
  else
    /usr/bin/time -p npm install --no-audit --no-fund
  fi
  /usr/bin/time -p npm run build --if-present
  for candidate in dist build out; do
    if [[ -f "$PROJECT_DIR/$candidate/index.html" ]]; then
      STATIC_DIR="$PROJECT_DIR/$candidate"
      break
    fi
  done
  if [[ ! -f "$STATIC_DIR/index.html" ]]; then
    echo "Build completed but no static index.html was found in dist/, build/, or out/." >&2
    exit 1
  fi
elif [[ -f "$PROJECT_DIR/index.html" ]]; then
  /usr/bin/time -p cp "$PROJECT_DIR/index.html" "$STATIC_DIR/index.html"
elif [[ ! -f "$STATIC_DIR/index.html" ]]; then
  # Keep a clean checkout launchable when it contains no app source yet.
  /usr/bin/time -p tee "$STATIC_DIR/index.html" >/dev/null <<'HTML'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#111326"><title>Pixel game preview</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 0,#28375e,#111326 65%);color:#f4f1ff;font:16px/1.55 system-ui,sans-serif}.card{width:min(92vw,760px);padding:clamp(24px,6vw,64px);border:1px solid #ffffff24;border-radius:24px;background:#171a32e8;box-shadow:0 28px 90px #080a18aa}.mark{font-size:44px;image-rendering:pixelated}.eyebrow{color:#9ee7ce;text-transform:uppercase;letter-spacing:.16em;font-size:12px;font-weight:800}h1{font-size:clamp(30px,6vw,56px);line-height:1.05;margin:10px 0 18px;letter-spacing:-.04em}p{color:#c7c9da;max-width:55ch}.note{margin-top:28px;padding:16px;border-left:3px solid #9ee7ce;background:#ffffff09;color:#d9dbea}code{color:#a5f1d8}
</style></head>
<body><main class="card"><div class="mark" aria-hidden="true">✦</div><div class="eyebrow">Pixel game · project preview</div><h1>Your adventure is ready to begin.</h1><p>The static preview server is running. Add the game entry page or build output to this project to replace this launch screen.</p><div class="note">Preview status: <strong>online</strong> · Listening on port <code>3000</code> by default.</div></main></body>
</html>
HTML
fi

export STATIC_DIR
/usr/bin/time -p node -e 'const fs=require("node:fs"); const path=require("node:path"); const file=path.join(process.env.OPENCODE_WEB_DIR,"deployment-output.json"); fs.writeFileSync(file,JSON.stringify({project:process.env.PROJECT_DIR,directory:process.env.STATIC_DIR}));'

cd "$STATIC_DIR"
# The launcher owns deployment metadata; prevent the runtime helper from replacing it with dist/ as the project root.
OPENCODE_WEB_DIR= /usr/bin/time -p node "$RUNTIME_DIR/scripts/default-start.mjs"
