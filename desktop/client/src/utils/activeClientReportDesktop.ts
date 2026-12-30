/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 CloudCord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createStore, get, update, UseStore } from "@api/DataStore";

import { ActiveClientReportState, createActiveClientDailyReport } from "./activeClientDailyReport";

// Use a dedicated, local database; the default DataStore is exported and can
// participate in settings sync. Neither consent nor tokens belong there.
let localStore: UseStore | undefined;
const store = () => localStore ??= createStore("CloudCordDailyActivityLocal", "report");
const key = "state";

export const desktopActiveReportingSupported = () => !IS_REPORTER &&
    typeof globalThis.indexedDB !== "undefined" && typeof globalThis.crypto?.getRandomValues === "function";

export const desktopActiveClientReport = createActiveClientDailyReport({
    read: () => get<ActiveClientReportState>(key, store()),
    update: change => update<ActiveClientReportState>(key, change, store()),
    // Use the real browser fetch, not the userscript GM polyfill, so the
    // no-credentials and no-redirect options are consistently honored.
    fetch: (url, options) => globalThis.fetch(url, options),
    random: () => globalThis.crypto.getRandomValues(new Uint8Array(16)),
    now: () => Date.now(),
    visible: () => document.visibilityState === "visible",
});

export function startDesktopActiveClientReport() {
    if (!desktopActiveReportingSupported()) return;
    const open = () => { void desktopActiveClientReport.opened(); };
    document.addEventListener("visibilitychange", open);
    window.addEventListener("focus", open);
    open();
}
