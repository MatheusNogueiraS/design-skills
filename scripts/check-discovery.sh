#!/usr/bin/env bash
# Checks that the skills CLI (npx skills) finds every skill in skills/, the same
# way it will when someone runs `npx skills add MatheusNogueiraS/design-skills`.
set -euo pipefail
cd "$(dirname "$0")/.."

expected=$(find skills -name SKILL.md | wc -l | tr -d ' ')
if [ "$expected" -eq 0 ]; then
  echo "No skills yet, nothing to discover."
  exit 0
fi

output=$(DISABLE_TELEMETRY=1 INSTALL_INTERNAL_SKILLS=1 npx -y skills add . --list 2>&1 || true)
found=$(printf '%s' "$output" | grep -oE 'Found [0-9]+ skill' | grep -oE '[0-9]+' | head -1 || true)

if [ "${found:-0}" != "$expected" ]; then
  printf '%s\n' "$output"
  echo "FAIL: skills/ has $expected SKILL.md file(s) but the skills CLI found ${found:-0}."
  exit 1
fi
echo "PASS: the skills CLI finds all $expected skill(s)."
