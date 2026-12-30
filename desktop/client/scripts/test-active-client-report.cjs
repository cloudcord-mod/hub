const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { ACTIVE_CLIENT_REPORT_URL, createActiveClientDailyReport } = require("../src/utils/activeClientDailyReport.ts");

function fixture() {
    let state;
    let date = Date.UTC(2026, 11, 30, 18);
    let visible = true;
    let transaction = Promise.resolve();
    let randomCalls = 0;
    let status = 204;
    let requests = [];
    const deps = {
        read: async () => structuredClone(state),
        update(change) {
            transaction = transaction.catch(() => {}).then(() => { state = change(structuredClone(state)); });
            return transaction;
        },
        async fetch(url, options) {
            requests.push([url, options]);
            if (status === 0) throw new Error("offline");
            return { status };
        },
        random() { return new Uint8Array(16).fill(++randomCalls); },
        now: () => date,
        visible: () => visible,
    };
    return {
        deps, requests,
        report: () => createActiveClientDailyReport(deps),
        activate: enabled => { state = { enabled }; },
        state: () => state,
        date: delta => { date += delta; },
        status: n => { status = n; },
        visible: yes => { visible = yes; },
    };
}

test("default-off, no request at hidden startup; request contains only date and random token", async () => {
    const f = fixture();
    const p = f.report();
    await p.opened();
    assert.equal(f.requests.length, 0);
    f.visible(false);
    assert.equal(await p.setEnabled(true), true);
    assert.equal(f.requests.length, 0);
    f.visible(true);
    await p.opened();
    assert.equal(f.requests.length, 1);
    const [url, options] = f.requests[0];
    assert.equal(url, ACTIVE_CLIENT_REPORT_URL);
    assert.deepEqual(JSON.parse(options.body), { day: "2026-12-30", token: "01".repeat(16) });
    assert.deepEqual(options.headers, { "Content-Type": "application/json" });
    assert.equal(options.credentials, "omit");
    assert.equal(options.redirect, "error");
    assert.equal(options.referrerPolicy, "no-referrer");
    assert.equal(f.state().claim.token, undefined);
});

test("parallel opens and reloads count once; UTC rollover changes token", async () => {
    const f = fixture();
    f.activate(true);
    await Promise.all([f.report().opened(), f.report().opened(), f.report().opened()]);
    await f.report().opened();
    assert.equal(f.requests.length, 1);
    f.date(6 * 60 * 60_000);
    await f.report().opened();
    assert.equal(f.requests.length, 2);
    assert.deepEqual(JSON.parse(f.requests[1][1].body), { day: "2026-12-31", token: "02".repeat(16) });
});

test("offline retries are delayed, bounded and use the same token that UTC day", async () => {
    const f = fixture();
    f.activate(true);
    f.status(0);
    await f.report().opened();
    await f.report().opened();
    assert.equal(f.requests.length, 1);
    f.date(5 * 60_000);
    await f.report().opened();
    assert.equal(f.requests.length, 2);
    assert.equal(f.requests[0][1].body, f.requests[1][1].body);
    f.date(12 * 60_000);
    await f.report().opened();
    assert.equal(f.requests.length, 2);
});

test("opt-out aborts a request, erases its token and prevents resend on re-enable that day", async () => {
    const f = fixture();
    f.activate(true);
    const baseFetch = f.deps.fetch;
    let began;
    const started = new Promise(resolve => { began = resolve; });
    f.deps.fetch = async (url, options) => {
        await baseFetch(url, options);
        began(options.signal);
        await new Promise(resolve => options.signal.addEventListener("abort", resolve, { once: true }));
        throw new Error("aborted");
    };
    const p = f.report();
    const opening = p.opened();
    const signal = await started;
    assert.equal(await p.setEnabled(false), false);
    await opening;
    assert.equal(signal.aborted, true);
    assert.equal(f.state().claim.token, undefined);
    assert.equal(await p.setEnabled(true), true);
    await p.opened();
    assert.equal(f.requests.length, 1);
});

test("unavailable secure randomness or storage fails closed", async () => {
    const f = fixture();
    f.activate(true);
    f.deps.random = () => { throw new Error("unavailable"); };
    await f.report().opened();
    assert.equal(f.requests.length, 0);
    f.deps.update = async () => { throw new Error("storage unavailable"); };
    await f.report().opened();
    assert.equal(f.requests.length, 0);
});

test("entry point uses the local-only bridge and the opt-in settings control", () => {
    const src = name => readFileSync(join(__dirname, "../src", name), "utf8");
    assert.match(src("Vencord.ts"), /startAllPlugins\(StartAt.WebpackReady\);\s*startDesktopActiveClientReport\(\);/);
    const bridge = src("utils/activeClientReportDesktop.ts");
    assert.match(bridge, /createStore\("CloudCordDailyActivityLocal", "report"\)/);
    assert.match(bridge, /document.addEventListener\("visibilitychange", open\)/);
    assert.match(bridge, /window.addEventListener\("focus", open\)/);
    assert.match(src("components/settings/tabs/vencord/index.tsx"), /desktopActiveClientReport.setEnabled\(enabled\)/);
    assert.match(src("main/csp/index.ts"), /"https:\/\/getcloudcord\.com\/v1\/usage\/active\/check": ConnectSrc/);
});
