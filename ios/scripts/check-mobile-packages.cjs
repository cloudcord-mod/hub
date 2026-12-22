const fs=require("node:fs"),assert=require("node:assert/strict"),es=require("esbuild");
const read=p=>fs.readFileSync(p,"utf8"), root=process.argv[2];
const data={}, noop=()=>{}, repo="https://raw.githubusercontent.com/cloudcord-mod/plugins/main/";
const React={createElement:(type,props,child)=>({type,props,child})};
const mocks={AppState:{currentState:"active"},settings:{},getCorePlugins:()=>({}),Platform:{OS:'android'},awaitStorage:noop,createStorage:k=>data[k]??={},updateStorage:(k,v)=>data[k]=v,getPreloadedStorage:k=>data[k],preloadStorageIfExists:k=>!!data[k],writeFile:(k,v)=>data[k]=v,readFile:k=>data[k],purgeStorage:k=>delete data[k],removeFile:k=>delete data[k],
safeFetch:async url=>{assert(String(url).startsWith(repo));const text=()=>read(root+"/"+String(url).slice(repo.length));return {text,json:()=>JSON.parse(text())}},
createBunnyPluginApi:()=>({disposers:[],object:{metro:{common:{React}},plugin:{cloudCordTools:()=>({setEnabled:noop})}}})};
const m={};
new Function("module","require","globalEvalWithSourceUrl",es.transformSync(read("ios/runtime/src/lib/addons/plugins/index.ts"),{loader:"ts",format:"cjs"}).code)(m,()=>mocks,undefined);
const api=m.exports;
(async()=>{
 await api.updateRepository(repo);
 assert.equal(api.registeredPlugins.size,16);
 for(const id of api.registeredPlugins.keys()){
 if(id==="cloudcord.fakeorbs")continue;
 await api.installPlugin(id,true);
 const screen=api.getPluginSettingsComponent(id);
 assert.equal(typeof screen().type,"function");
 api.disablePlugin(id);
 assert.equal(api.getPluginSettingsComponent(id),null);
 await api.enablePlugin(id,true);
 assert.equal(typeof api.getPluginSettingsComponent(id)().type,"function");
 await api.uninstallPlugin(id);
 assert(!api.isPluginInstalled(id));
 }
 const id="cloudcord.fakeprofile";
 await api.installPlugin(id,true);
 api.pluginInstances.clear();
 api.registeredPlugins.clear();
 const cancel=await api.updatePlugins();
 cancel();
 await api.initPlugins();
 await new Promise(r=>setImmediate(r));
 assert.equal(typeof api.getPluginSettingsComponent(id)().type,"function");
 api.pluginInstances.clear();
 assert.equal(api.canRestoreEditor(id),true);
 mocks.settings.safeMode={enabled:true};
 await api.restoreEditor(id);
 assert.equal(api.getPluginSettingsComponent(id),null);
 mocks.settings.safeMode.enabled=false;
 await Promise.all([api.restoreEditor(id),api.restoreEditor(id)]);
 assert.equal(typeof api.getPluginSettingsComponent(id)().type,"function");
 api.disablePlugin(id);
 await api.restoreEditor(id);
 assert.equal(api.getPluginSettingsComponent(id),null);
 const sheet=read("ios/runtime/src/core/ui/settings/pages/Plugins/sheets/PluginInfoActionSheet.tsx");
 const handler=sheet.split("const refetchPlugin = ")[1].split("};")[0]+"}";
 const notices=[];
 const refresh=new Function("plugin","showToast","setLoading","isVendettaPlugin","registeredPlugins","updateAndWritePlugin","isPluginInstalled","return "+handler)({id},s=>notices.push(s),noop,false,api.registeredPlugins,api.updateAndWritePlugin,api.isPluginInstalled);
 const key="plugins/scripts/"+id+".js";
 data[key]="obsolete";
 await refresh();
 assert.equal(data[key],read(root+"/builds/"+id+"/index.js"));
 assert.equal(api.isPluginEnabled(id),false);
 assert.match(notices.pop(),/downloaded/);
 mocks.safeFetch=async()=>{throw Error("offline")};
 await refresh();
 assert.match(notices.pop(),/Failed/);
 assert.equal(data[key],read(root+"/builds/"+id+"/index.js"));
 const wf=read(".github/workflows/cloudcord.yml");
 const hook="const applyFamily = "+wf.split("const applyFamily = ")[1].split("if (styledName)")[0]+";return applyFamily";
 for(const color of ["#181818","#fafafa"]){
 const render=new Function("createElement","Text","LocalNameText","isCurrentUser","preview","localFamily",es.transformSync(hook,{loader:"ts"}).code)(React.createElement,"Text","LocalNameText",()=>true,{enabled:true},()=>"Test");
 const result=render(null,{props:{userId:"1",name:"Example"}});
 assert.equal(result.props.color,"text-normal");
 assert.equal(result.child.props.style.color??({"text-normal":color})[result.props.color],color);
 assert.equal(result.child.props.style.fontFamily,"Test");
 }
 console.log("15 package lifecycles passed. Profile text inherits both theme colors.");
})().catch(e=>{console.error(e);process.exitCode=1});
