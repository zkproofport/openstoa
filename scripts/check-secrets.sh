#!/usr/bin/env bash
# Scan commits for secrets with gitleaks and this repository's .gitleaks.toml.
#
#   scripts/check-secrets.sh                 commits on this branch not on origin/main
#   scripts/check-secrets.sh <base> <head>   commits in base..head (CI passes these)
#
# Needs gitleaks 8.30.1 on PATH (macOS: brew install gitleaks). CI installs
# the release binary by checksum. Exit 1 means a secret was found: remove it
# from the commit, and if it was ever pushed, revoke it first.
set -euo pipefail

REPO=$(git rev-parse --show-toplevel)
cd "$REPO"

command -v gitleaks >/dev/null || { echo "gitleaks is not installed (brew install gitleaks)" >&2; exit 2; }

ZERO=0000000000000000000000000000000000000000
if [ $# -eq 2 ]; then
  BASE=$1; HEAD=$2
elif [ $# -eq 0 ]; then
  BASE=$(git merge-base HEAD origin/main); HEAD=$(git rev-parse HEAD)
else
  echo "usage: $0 [<base> <head>]" >&2; exit 2
fi

if [ "$BASE" = "$ZERO" ] || ! git cat-file -e "$BASE^{commit}" 2>/dev/null; then
  RANGE="-1 $HEAD"          # new branch or unknown base: scan the tip commit
else
  RANGE="$BASE..$HEAD"
fi

echo "gitleaks $(gitleaks version) over $RANGE"
gitleaks git --config .gitleaks.toml --log-opts="$RANGE" --redact --no-banner --verbose .
