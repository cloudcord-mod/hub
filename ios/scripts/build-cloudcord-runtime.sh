#!/usr/bin/env bash
set -e
cd _cloudcord_source
set +e
build_output=$(bun run build -- --build-minify 2>&1)
build_status=$?
set -e
printf '%s\n' "$build_output"
if [ "$build_status" -ne 0 ]; then
  printf '%s\n' "$build_output" | tail -80 | while IFS= read -r line; do
    safe_line=${line//'%'/'%25'}
    safe_line=${safe_line//$'\r'/'%0D'}
    safe_line=${safe_line//$'\n'/'%0A'}
    echo "::error title=Runtime build failed::$safe_line"
  done
  exit "$build_status"
fi

mkdir -p ../dist

cp dist/kettu.js ../cloudcord.js
cp dist/kettu.min.js ../cc.js
cp dist/kettu.min.js ../cloudcord.min.js

cp dist/kettu.js ../dist/cloudcord.js
cp dist/kettu.min.js ../dist/cc.js
cp dist/kettu.min.js ../dist/cloudcord.min.js

# A bundled Moment must remain available even when Discord removes it.
grep -q 'node_modules/moment/moment.js' ../dist/cloudcord.js
if grep -Eq '"moment"[[:space:]]*:[[:space:]]*findByPropsLazy' shims/depsModule.ts; then
  echo "Moment must not depend on Discord module discovery" >&2
  exit 1
fi
node --check ../dist/cc.js
grep -q 'CloudSync' ../dist/cc.js
grep -q 'BotCord' ../dist/cc.js
grep -F -q 'Import .cx file' ../dist/cc.js
grep -F -q 'Install from URL' ../dist/cc.js
if grep -Eq 'label:[[:space:]]*"CX Extensions"' ../dist/cc.js; then
  echo "CX add-ons must use the Plugins and Themes pages"
  exit 1
fi
grep -q 'CloudCord section registration failed' ../dist/cc.js
grep -q 'CloudCord settings renderer patch failed' ../dist/cc.js
grep -q 'CloudCord settings module could not be attached' ../dist/cc.js
for fallback in \
  renderer-live-table renderer-export-accessor \
  deferred-module-observer create-list-before create-list-after-input create-list-after-output \
  settings-overview-before settings-overview-after-direct settings-overview-after-tree \
  legacy-settings-panel legacy-screen-route; do
  grep -q "$fallback" ../dist/cc.js
done
