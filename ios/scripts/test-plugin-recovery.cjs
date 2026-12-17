const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { transformSync } = require('esbuild');

const source = fs.readFileSync(path.join(__dirname, '../runtime/src/lib/addons/plugins/index.ts'), 'utf8');
const start = source.indexOf('export async function initPlugins()');
const fn = source.slice(start, source.indexOf('\n}', start) + 2).replace('export ', '');
const code = transformSync(fn, { loader: 'ts' }).code;

(async () => {
    for (const safeMode of [true, false]) {
        const calls = [];
        const settings = {};
        const context = {
            settings,
            pluginRepositories: {},
            pluginSettings: {},
            registeredPlugins: new Map([['enabled', {}], ['disabled', {}]]),
            async awaitStorage(...stores) {
                assert.ok(stores.includes(settings));
                settings.safeMode = { enabled: safeMode };
            },
            isPluginEnabled: id => id === 'enabled',
            async startPlugin(id) { calls.push(id); },
        };
        vm.runInNewContext(code, context);
        await context.initPlugins();
        assert.deepEqual(calls, safeMode ? [] : ['enabled']);
    }
    console.log('PASS core plugin startup respects persisted safe mode and enabled state');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
