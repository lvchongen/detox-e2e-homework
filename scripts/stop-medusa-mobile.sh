#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

for session in medusa-images medusa-backend medusa-metro; do
  while read -r screen_id; do
    screen -S "$screen_id" -X quit >/dev/null 2>&1 || true
  done < <(screen -ls | awk -v name=".$session" 'index($1, name) > 0 { print $1 }' || true)
done

for port in 8081 9000 9100; do
  while read -r pid; do
    command="$(ps -p "$pid" -o command= || true)"
    cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p' || true)"
    if printf '%s\n%s\n' "$command" "$cwd" | grep -q "$ROOT_DIR"; then
      kill "$pid" >/dev/null 2>&1 || true
    fi
  done < <(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
done

echo "Stopped Medusa mobile E2E screen sessions."
