#!/usr/bin/env bash
set -euo pipefail

echo "[INFO] repository skeleton check"

test -f AGENTS.md
test -f README.md
test -d docs
test -d tasks
test -d frontend

echo "[OK] base files exist"
