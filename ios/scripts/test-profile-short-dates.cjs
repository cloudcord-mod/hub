const assert = require("node:assert/strict");
const src = require("node:fs").readFileSync(".github/workflows/cloudcord.yml", "utf8");
function extract(name) {
    const start = src.indexOf("function " + name + "(");
    assert.ok(start > 0);
    return src.slice(start,src.indexOf("\n          }",start)) + "\n}";
}
const js = require("esbuild").transformSync(extract("profileDate") + "\n" + extract("normalizeDateInput"),{loader:"ts"}).code;
const parse = require("node:vm").runInNewContext(js + "\nnormalizeDateInput");
for (const input of ["6/1/24","06.01.2024","2024-1-6","6-1-2024"]) assert.equal(parse(input),"2024-01-06");
assert.equal(parse("6/1/20",false), null);
assert.equal(parse("29/2/24"),"2024-02-29");
for(const bad of ["29/2/23","31/4/24","1/1/2999","1/2/2","6/1/202","0/0/24"])assert.equal(parse(bad),null);
console.log("PASS short dates, partial input, leap years, invalid and future dates");
