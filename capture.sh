#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RUNTIME_DIR="${RUNTIME_DIR:-$PROJECT_DIR/.omgithub}"
export RUNTIME_DIR

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL to capture.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory outside the source tree.}"

[[ "$CAPTURE_DIR" != "$PROJECT_DIR" && "$CAPTURE_DIR" != "$PROJECT_DIR/"* ]] || {
  echo "CAPTURE_DIR must be outside the project source tree." >&2
  exit 1
}
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"

# default-capture opens CAPTURE_URL verbatim, waits for visible content and fonts,
# saves final-desktop.png/final-mobile.png, and closes only its own browser.
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
