const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const src = fs.readFileSync("ios/runtime/src/core/ui/settings/pages/StoreCloud/NimBack.tsx","utf8");
const js = require("esbuild").transformSync(src,{loader:"tsx",format:"cjs"}).code;
let cursor, dialog, enabled = true, user = "first";
const state = [], calls = [], mod = {};
const item = {id:"example",name:"Example",isEnabled:()=>enabled,toggle:async value=>{await Promise.resolve();enabled=value;}};
const controls = new Map();
const mocks = {
  __esModule:true,default:x=>x,settings:{},registeredPlugins:new Map(),
  VdPluginManager:{plugins:{example:item}},findByStoreNameLazy:()=>({getCurrentUser:()=>({id:user})}),
  useState(initial){const i=cursor++;if(i>=state.length)state[i]=typeof initial==="function"?initial():initial;return [state[i],v=>state[i]=v]},
  useEffect(){},Alert:{alert:(title,body,buttons)=>{dialog={title,body,buttons}}}
};
vm.runInNewContext(js,{
  require:()=>mocks,module:mod,AbortController,setTimeout,clearTimeout,
  React:{createElement(_,props){if(props?.text)controls.set(props.text,props);if(props?.onChange)controls.set("code",props)}},
  async fetch(url,opts){
    const kind=url.split("/").pop(), body=JSON.parse(opts.body);
    calls.push({kind,body});
    return {ok:true,json:async()=>kind==="session"?{session:"test-session"}:kind==="backup"?{saved:true}:{enabled:["example","missing"]}};
  }
});
function render(){cursor=0;controls.clear();mod.exports.default();}
(async()=>{
  render();controls.get("code").onChange("a".repeat(20));render();
  controls.get("Back up plugins").onPress();
  assert.equal(calls.length,0);
  await dialog.buttons[1].onPress();
  assert.deepEqual(calls[1].body.enabled,["example"]);
  enabled=false;render();
  await controls.get("Review backup").onPress();
  assert.deepEqual(calls.map(c=>c.kind),["session","backup","restore"]);
  assert.equal(calls[2].body.session,"test-session");
  assert.match(dialog.body,/missing/);assert.equal(enabled,false);
  await dialog.buttons[1].onPress();assert.equal(enabled,true);
  user="second";render();assert(controls.get("Review backup").disabled);
  console.log("PASS mobile NimBack single connection, backup, review, confirmation, skipped missing plugins and account switch");
})().catch(e=>{console.error(e);process.exitCode=1});
