#!/usr/bin/env bash
set -euo pipefail
SUITE="${1:-all}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
python "$ROOT/harness/runner.py" run "$SUITE"
