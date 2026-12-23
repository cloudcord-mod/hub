#!/usr/bin/env bash
set -e
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add cc.js cloudcord.js cloudcord.min.js dist/cc.js dist/cloudcord.js dist/cloudcord.min.js
if ! git diff --cached --quiet; then
  git commit -m "build: record CloudCord runtime payload [skip ci]"
fi
python3 - <<'PY'
from pathlib import Path
import hashlib, json, os, subprocess
# Pin the manifest to the same bytes it hashes. Branch URLs can
# briefly serve a different generation from the cached manifest.
payload_commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
runtime = subprocess.check_output(["git", "show", f"{payload_commit}:dist/cc.js"])
manifest = {
    "schema": 1,
    "version": os.environ.get("GITHUB_SHA", "local"),
    # Existing Android loaders validate this exact repository prefix.
    "url": f"https://raw.githubusercontent.com/xohus/cloudcord/{payload_commit}/dist/cc.js",
    "sha256": hashlib.sha256(runtime).hexdigest(),
    "size": len(runtime),
}
Path("dist/runtime-manifest.json").write_text(json.dumps(manifest, separators=(",", ":")) + "\n", encoding="utf-8")
PY
git add dist/runtime-manifest.json
if git diff --cached --quiet; then
  echo "Runtime is already current"
  exit 0
fi
git commit -m "build: publish CloudCord runtime [skip ci]"
if ! git push origin HEAD:main; then
  git fetch --no-auto-maintenance origin main
  if git diff --quiet HEAD origin/main -- cc.js cloudcord.js cloudcord.min.js dist/cc.js dist/cloudcord.js dist/cloudcord.min.js dist/runtime-manifest.json; then
    echo "The identical runtime was already published by another job"
  else
    echo "::error::Runtime publication conflicted with a newer change; refusing to overwrite it"
    exit 1
  fi
fi
