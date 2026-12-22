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

const pickerStart = workflow.indexOf("function NameStylePicker(");
const pickerEnd = workflow.indexOf("function ActionButton(", pickerStart);
assert(pickerStart > end && pickerEnd > pickerStart);
const picker = transformSync(workflow.slice(pickerStart, pickerEnd), {loader:"tsx"}).code;
for (const field of ["fontId", "effectId"]) {
    const components = [];
    const ctx = {
        field, preview: {displayName: "Profile test"},
        localFamily: () => "CCBangers", LocalNameText: "NativeText",
        useState: value => [typeof value === "function" ? value() : value, () => {}],
        require(path) {
            assert.equal(path, "@core/ui/settings/components/ProfileStudio");
            return { Field: "Field" };
        },
        React: { createElement(type) { assert(type); components.push(type); } },
        ScrollView: "ScrollView", NameStylePreview: "Preview", TextInput: "Input",
        Button: "Button", TableRow: "TableRow", View: "View", Text: "Text",
        findByProps: () => undefined,
        nativeNameStyleOptions: () => [{label:"Default", value:11}]
    };
    vm.runInNewContext(picker + "\nNameStylePicker({field, onSelect() {}})", ctx);
    assert(components.includes("Field") && components.includes("TableRow"));
}
console.log("PASS render both picker screens with their own dependencies");
