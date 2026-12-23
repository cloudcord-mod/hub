#!/usr/bin/env bash
set -e

node ios/scripts/test-official-badge-contrast.cjs
node ios/scripts/test-mobile-report-regressions.cjs
node ios/scripts/test-profile-refresh.cjs
node ios/scripts/test-profile-refresh-budget.cjs
node ios/scripts/test-real-profile-view.cjs
node ios/scripts/test-profile-sync-regressions.cjs
node ios/scripts/test-message-identity.cjs
node ios/scripts/test-profile-identity-render.cjs
node ios/scripts/test-profile-studio-preview.cjs
node ios/scripts/test-modal-load-regressions.cjs
node ios/scripts/test-settings-route.cjs
node ios/scripts/test-settings-deferred.cjs
node ios/scripts/test-addon-loading.cjs
(cd desktop/client && node scripts/test-addons-navigation.cjs)
node ios/scripts/test-mobile-account-isolation.cjs
node ios/scripts/test-mobile-fake-friends.cjs
node ios/scripts/test-modal-compatibility.cjs
node ios/scripts/test-media-load-races.cjs
node ios/scripts/test-media-sync-snapshot.cjs
node ios/scripts/test-banner-without-native.cjs
node ios/scripts/test-name-picker.cjs
node ios/scripts/test-profile-short-dates.cjs
node ios/scripts/test-nitro-date-sync.cjs
node ios/scripts/test-nimback-ui.cjs
node ios/scripts/test-auto-update.cjs
node ios/scripts/test-runtime-download-timeout.cjs
CLOUDCORD_NETWORK_SOURCE=ios/runtime/src/lib/utils/profileSyncNetwork.ts node desktop/client/scripts/test-profile-network-timeout.cjs
for test in profile-local profile-identity-render published-badges message-identity message-previews profile-device-only profile-billing-isolation profile-refresh-budget profile-editor-tabs; do
  node "ios/scripts/test-$test.cjs"
done
