/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 CloudCord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const ACTIVE_CLIENT_REPORT_URL = "https://getcloudcord.com/v1/usage/active/check";
const RETRY_MS = 5 * 60_000;
const TIMEOUT_MS = 5_000;

type DailyClaim = { day: string; token?: string; attempts: number; retryAt: number; };
export type ActiveClientReportState = { enabled: boolean; claim?: DailyClaim; };

type Dependencies = {
    read(): Promise<ActiveClientReportState | undefined>;
    update(change: (before: ActiveClientReportState | undefined) => ActiveClientReportState): Promise<void>;
    fetch(url: string, options: RequestInit): Promise<Response>;
    random(bytes: Uint8Array): Uint8Array;
    now(): number;
    visible(): boolean;
};

export function createActiveClientDailyReport(deps: Dependencies) {
    let reporting = false;
    let optingOut = false;
    let inFlight: AbortController | undefined;
    const dayAt = (time: number) => new Date(time).toISOString().slice(0, 10);

    async function enabled() {
        try { return !optingOut && (await deps.read())?.enabled === true; }
        catch { return false; }
    }

    async function setEnabled(value: boolean) {
        if (!value) {
            optingOut = true;
            inFlight?.abort();
        }
        try {
            await deps.update(before => {
                const current = before?.claim?.day === dayAt(deps.now()) ? before.claim : undefined;
                return {
                    enabled: value,
                    // Keep only the day/attempt marker after opt-out so switching
                    // back on that day cannot generate a second token.
                    claim: !value && current ? { day: current.day, attempts: current.attempts, retryAt: current.retryAt } : current,
                };
            });
            if (value) {
                optingOut = false;
                void opened();
            }
        } catch {
            // No storage means no new consent or network request.
        }
        return enabled();
    }

    async function opened() {
        if (reporting || optingOut || !deps.visible()) return;
        reporting = true;
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
            if (!await enabled()) return;
            const now = deps.now();
            const day = dayAt(now);
            let token: string | undefined;
            await deps.update(before => {
                if (before?.enabled !== true || optingOut) return before ?? { enabled: false };
                const claim = before.claim?.day === day ? before.claim : undefined;
                if (claim && (!claim.token || claim.attempts >= 2 || now < claim.retryAt)) return before;
                token = claim?.token ?? Array.from(deps.random(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
                if (!/^[0-9a-f]{32}$/.test(token)) throw new Error("Secure randomness unavailable");
                return { enabled: true, claim: { day, token, attempts: (claim?.attempts ?? 0) + 1, retryAt: now + RETRY_MS } };
            });
            if (!token) return;

            // Re-read the local preference after the atomic claim (including
            // an opt-out from another window); never send a stale UTC day.
            const current = await deps.read();
            if (optingOut || current?.enabled !== true || current.claim?.token !== token ||
                dayAt(deps.now()) !== day || !deps.visible()) return;

            const controller = inFlight = new AbortController();
            timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
            const response = await deps.fetch(ACTIVE_CLIENT_REPORT_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ day, token }),
                credentials: "omit",
                redirect: "error",
                referrerPolicy: "no-referrer",
                cache: "no-store",
                signal: controller.signal,
            });
            if (response.status === 204 || response.status === 400) {
                // Acknowledged (including deduplication) or terminal rejection;
                // discard the token and retain only the local day marker.
                await deps.update(before => {
                    const claim = before?.claim;
                    if (!before || claim?.day !== day || claim.token !== token) return before ?? { enabled: false };
                    return { ...before, claim: { day, attempts: claim.attempts, retryAt: claim.retryAt } };
                });
            }
        } catch {
            // Optional report; skip unavailable storage, randomness or network.
        } finally {
            if (timeout !== undefined) clearTimeout(timeout);
            inFlight = undefined;
            reporting = false;
        }
    }

    return { enabled, setEnabled, opened };
}
