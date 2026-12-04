#!/usr/bin/env bash
# Maintain and install the Cursor copy of the modus-ui-conformance skill.
#
#   scripts/cursor-skill.sh check                      validate the Cursor skill and report drift
#   scripts/cursor-skill.sh sync                       re-copy reference-components/ into the skill
#   scripts/cursor-skill.sh install --user             install to ~/.cursor/skills/
#   scripts/cursor-skill.sh install --project <dir>    install to <dir>/.cursor/skills/
set -euo pipefail

NAME="modus-ui-conformance"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL="$ROOT/.cursor/skills/$NAME"
RULE="$ROOT/.cursor/rules/$NAME.mdc"

fail() { echo "FAIL: $*" >&2; exit 1; }

check() {
  local errors=0
  err() { echo "FAIL: $*" >&2; errors=$((errors + 1)); }

  [ -f "$SKILL/SKILL.md" ] || { err "missing $SKILL/SKILL.md"; exit 1; }
  head -n 1 "$SKILL/SKILL.md" | grep -qx -- '---' || err "SKILL.md has no frontmatter"
  grep -qx "name: $NAME" "$SKILL/SKILL.md" || err "frontmatter name must be '$NAME' (must match the folder name)"
  grep -q '^description: .\+' "$SKILL/SKILL.md" || err "frontmatter description is missing or empty"
  [ -d "$SKILL/reference-components" ] || err "skill has no reference-components/ folder"

  if ! diff -rq "$ROOT/reference-components" "$SKILL/reference-components" >/dev/null 2>&1; then
    err "reference-components/ differs from the root copy - run: scripts/cursor-skill.sh sync"
  fi

  # Every reference-components/... path named in SKILL.md and the rule must exist in the skill folder.
  local refs path
  refs="$(grep -ohE 'reference-components/[A-Za-z0-9_./-]*[A-Za-z0-9_/]' "$SKILL/SKILL.md" "$RULE" 2>/dev/null | sort -u)"
  while IFS= read -r path; do
    [ -z "$path" ] && continue
    [ -e "$SKILL/$path" ] || err "SKILL.md/rule mentions '$path' but it does not exist in the skill"
  done <<< "$refs"

  # The tab and shell paths SKILL.md tells the agent to read.
  for path in \
    reference-components/idbi-hackathon-ui/shell/app/layout/AppSidebar.tsx \
    reference-components/idbi-hackathon-ui/worked-example/MerchantAlerts/MerchantAlertsTab.tsx \
    reference-components/idbi-hackathon-ui/config/tailwind.config.ts; do
    [ -e "$SKILL/$path" ] || err "expected file missing: $path"
  done

  if grep -nE '\.claude|Browser pane\b' "$SKILL/SKILL.md" >/dev/null; then
    err "Cursor SKILL.md still contains Claude-specific references"
  fi

  [ -f "$RULE" ] || err "missing $RULE"
  head -n 1 "$RULE" | grep -qx -- '---' || err "rule has no frontmatter"
  grep -q '^description: .\+' "$RULE" || err "rule needs a description"

  if [ "$errors" -gt 0 ]; then
    echo "$errors problem(s) found." >&2
    exit 1
  fi
  echo "OK: Cursor skill is valid ($(find "$SKILL/reference-components" -type f | wc -l | tr -d ' ') reference files)."
}

sync() {
  rm -rf "$SKILL/reference-components"
  cp -R "$ROOT/reference-components" "$SKILL/reference-components"
  echo "Synced reference-components/ into $SKILL"
}

install() {
  local dest
  case "${1:-}" in
    --user) dest="${CURSOR_SKILLS_DIR:-$HOME/.cursor/skills}" ;;
    --project) [ -n "${2:-}" ] || fail "usage: install --project <dir>"; dest="$2/.cursor/skills" ;;
    *) fail "usage: install --user | install --project <dir>" ;;
  esac
  check
  mkdir -p "$dest"
  rm -rf "$dest/$NAME"
  cp -R "$SKILL" "$dest/$NAME"
  if [ "${1:-}" = "--project" ]; then
    mkdir -p "$2/.cursor/rules"
    cp "$RULE" "$2/.cursor/rules/$NAME.mdc"
  fi
  echo "Installed to $dest/$NAME"
}

case "${1:-}" in
  check) check ;;
  sync) sync ;;
  install) shift; install "$@" ;;
  *) sed -n '2,8p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
