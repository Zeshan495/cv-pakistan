#!/usr/bin/env bash
# Usage: ./scripts/set-repo.sh your-github-username
# Replaces the YOUR_GITHUB_USERNAME placeholder in README, package.json and the desktop menu.
set -euo pipefail
U="${1:?Give your GitHub username, e.g. ./scripts/set-repo.sh ali-khan}"
for f in README.md package.json electron/main.cjs; do
  sed -i.bak "s/YOUR_GITHUB_USERNAME/${U}/g" "$f" && rm -f "$f.bak"
done
echo "Done. Repo URLs now point to github.com/${U}/cv-pakistan"
