const {loadCxRuntime}=require("../../desktop/client/scripts/sync-cx-catalog.cjs");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const mod={exports:{}};
require("node:vm").runInNewContext(require("esbuild").transformSync(fs.readFileSync("desktop/client/src/utils/cxStudioCommands.ts","utf8"),{loader:"ts",format:"cjs"}).code,{module:mod});
const commands=mod.exports.studioCommands;
const cases=require("./studio-cases.json");
const cx=loadCxRuntime();
const dir="examples/cx/catalog/plugins";
const files=new Map(fs.readdirSync(dir).filter(f=>f.endsWith(".cx")).map(f=>{
 const source=fs.readFileSync(dir+"/"+f,"utf8");
 return [source.match(/on command "([^"]+)"/)?.[1],source];
}));
for(const [name,[key,args]] of Object.entries(cases)){
 const fn=commands[key];
 assert.equal(typeof fn,"function",name);
 const result=fn(...args);
 const source=files.get(name);
 assert.ok(source,name);
 const plugin=cx.parseCx(source);
 let run,reply;
 const session=cx.createCxSession();
 session.enable(source,{registerCommand(id,callback){
   assert.equal(id,name);
   run=callback;
   return ()=>{run=undefined};
 }},["commands.register","reply.local"]);
 const inputs=Object.fromEntries([...source.matchAll(/input "([^"]+)"/g)].map((m,i)=>[m[1],args[i]]));
 run({inputs,reply:value=>{reply=value}});
 assert.equal(reply,result,name);
 session.disable("plugin:"+plugin.name);
 assert.equal(run,undefined,name);
 assert.ok(result && !/NaN|undefined|Infinity/.test(result),name);
 assert.equal(fn(...args.map(()=>'')),undefined,name);
}
console.log(Object.keys(cases).length,"commands checked");
