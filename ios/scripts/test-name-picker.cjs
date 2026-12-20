const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { transformSync } = require("esbuild");
const workflow = fs.readFileSync(".github/workflows/cloudcord.yml", "utf8");
const start = workflow.indexOf("function nativeNameStyleOptions(");
const end = workflow.indexOf("function NameStylePreview(", start);
assert(start > 0 && end > start);
const js = transformSync(workflow.slice(start, end), {loader:"ts"}).code;
function read(options, labels, field = "fontId") {
    const ctx = {
        appearanceOptions: () => options,
        findByProps: key => key.startsWith("DISPLAY_NAME_") ? {[key]: labels} : undefined,
        field
    };
    return JSON.parse(vm.runInNewContext(js + "\nJSON.stringify(nativeNameStyleOptions(field))", ctx));
}
for (const labels of [{}, undefined, {0:"Default", 3:" ", 5:"Test font"}]) {
    assert.deepEqual(read([], labels).map(o => o.value), [11, 1]);
}
assert.deepEqual(read([{value:0,label:"None"}], {7:"Seven"}), [{value:7,label:"Seven"}]);
assert.deepEqual(read([{value:1,label:"One"}], {1:"Uno",2:"Two"}), [{value:1,label:"Uno"},{value:2,label:"Two"}]);
assert.deepEqual(read([], {}, "effectId"), []);
console.log("PASS name picker fallback, label merging and effects");
