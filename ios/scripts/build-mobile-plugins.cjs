const fs=require("node:fs"), path=require("node:path"), esbuild=require("esbuild");
const parse=require("@babel/parser").parse, walk=require("@babel/traverse").default, gen=require("@babel/generator").default;
const target=path.resolve(process.argv[2]);
const read=f=>fs.readFileSync(f,"utf8").replace(/\r/g,"");
const write=(f,s)=>fs.writeFileSync(f,s.replace(/\r/g,""));
const wf=".github/workflows/cloudcord.yml", pages="ios/runtime/src/core/ui/settings/pages/";
let workflow=read(wf);
const repo=JSON.parse(read(path.join(target,"repo.json")));
function src(page) {
 if(!["FakeProfile"].includes(page))return read(pages+page+"/index.tsx");
 return workflow.split("cat > src/core/ui/settings/pages/"+page+"/index.tsx <<'TSX'\n")[1].split("\n          TSX")[0].replace(/^          /gm,"");
}
const tools=src("Plugins").split("const cloudCordTools = [")[1].split("] as const")[0];
const host={}, routes={};
const tsx=(code)=>esbuild.transformSync(code,{loader:"tsx",jsxFactory:"React.createElement",jsxFragment:"React.Fragment",legalComments:"none",target:"es2020"}).code;
const globals=new Set("React AbortController fetch Reflect undefined Boolean Math String Number JSON Date Object Array Error RegExp Promise Set Map WeakMap WeakSet parseInt parseFloat isNaN console setTimeout clearTimeout setInterval clearInterval encodeURIComponent decodeURIComponent URL URLSearchParams Intl BigInt Symbol Infinity NaN".split(" "));
function pick(code, names){
 const input=parse(code,{sourceType:"module",plugins:["jsx","typescript"]});
 return names.map(name=>{
 const fn=input.program.body.map(n=>n.declaration||n).find(n=>n.type==="FunctionDeclaration"&&n.id?.name===name);
 if(!fn)throw Error("Missing "+name);
 return code.slice(fn.start,fn.end);
 }).join("\n");
}
for(const line of tools.split("\n")){
 const [,name,desc]=line.match(/name: "(\w+)".*?description: "([^"]+)"/)||[];
 if(!name||name==="FakeOrbs"||line.includes("gate:")) continue;
 const id="cloudcord."+name.toLowerCase(),tool=line.match(/tool: "(\w+)"/)?.[1];
 let page="FakeProfile", component=name, code;
 if(["BioStudio","FakeFriends","ProfilePalette"].includes(name))page="Plugins";
 if(name==="CloudSync")page=component="StoreCloud";
 if(name==="BotCord")page="BotCord";
 if(tool){
 const extra={boosts:"BoostSection",server:"BoostSection",roles:"BoostSection",messages:"FakeMessagesSection",conversations:"FakeConversationsList",serverClone:"ServerCloneSection"}[tool];
 const section=tool==="serverClone"?"tools":"previews";
 let card=pick(src(page),["ExtrasCard"]);
 const start=card.indexOf('{section === "previews"'),end=card.lastIndexOf('</View>;');
 if(start<0||end<0)throw Error("Missing card");
 const all=card.slice(start,end);
 const pattern=/^        \{!tool \|\| tool === /gm;
 const starts=[...all.matchAll(pattern)].map(m=>m.index);
 let part=starts.map((v,i)=>all.slice(v,starts[i+1])).find(x=>x.split("?")[0].includes('"'+tool+'"'));
 if(!part&&tool==="serverClone")part="        <ServerCloneSection />";
 if(!part)throw Error("Missing section "+tool);
 part=part.split("</> :")[0].split("</>}")[0].trimEnd();
 card=card.slice(0,start)+part+"\n    </View>;\n}";
 code=card+"\n"+(extra?pick(src(page),[extra]):"")+"\nfunction "+name+"(){return <ScrollView keyboardShouldPersistTaps=\"handled\" contentContainerStyle={{padding:16,paddingBottom:48}}><ExtrasCard section=\""+section+"\" tool=\""+tool+"\" onReset={()=>refreshPreview()} /></ScrollView>}";
 }else if(name==="CloudSync"){
 // Keep 1.5 hosts working when the catalog updates before the runtime.
 code=pick(src(page),["CommunitySync",component])+"\nfunction SyncSettings(){ return NimBack ? <StoreCloud/> : <CommunitySync/>; }";
 component="SyncSettings";
 }else code=pick(src(page),name==="FakeProfile"?["ProfileSwatches",component]:[component]);
 const ast=parse(tsx(code),{sourceType:"script"});
 const names=new Set(),modules=new Set();
 walk(ast,{CallExpression(p){if(p.node.callee.name==="require"){let mod=p.node.arguments[0].value;if(!mod)throw Error("dynamic import");modules.add(mod);p.replaceWithSourceString("host.modules["+JSON.stringify(mod)+"]")}},
 Identifier(p){
 let k=p.node.name;
 if(k==="host"||globals.has(k)||p.scope.hasBinding(k,true))return;
 if(!p.isReferencedIdentifier()&&!(p.parent.type==="AssignmentExpression"&&p.key==="left"))return;
 names.add(k);p.replaceWithSourceString("host."+k);p.skip();
 }});
 // Older installed editors still use the original picker until their next refresh.
 if(name==="FakeProfile")names.add("ColorPickerRow");
 const full=parse(tsx(src(page)),{sourceType:"module"});
 walk(full,{Program(p){for(const k of names)if(!p.scope.hasBinding(k,true))throw Error(page+" "+k);}});
 const bindings=[...names].sort().map(k=>"get "+k+"() { return "+k+"; }"+(["preview","fakeProfileEditorOpen","suppressOwnPullUntil","publishTimer"].includes(k)?", set "+k+"(v: any) { "+k+" = v; }":""));
 const deps=[...modules].map(m=>JSON.stringify(m)+": require("+JSON.stringify(m)+")");
 (host[page]??=[]).push("case "+JSON.stringify(id)+": return { "+bindings.join(", ")+", modules: {"+deps.join(", ")+"} };");
 routes[id]=page;
 const folder=path.join(target,"builds",id);fs.mkdirSync(folder,{recursive:true});
 const toggle=["FakeProfile","FakeGift","FakeNitro"].includes(name)?name.slice(4).toLowerCase():null;
 const manifest={id,version:name==="FakeProfile"?"1.1.8":["CloudSync","FakeFriends"].includes(name)?"1.1.0":"1.0.0",spec:3,type:"plugin",main:"index.js",display:{name,description:desc+" Requires the CloudCord mobile plugin API.",authors:[{name:name==="CloudSync"?"nexpid":"CloudCord"}]}};
 const compatible = name === "FakeFriends" ? 'host?.modules?.["@core/ui/settings/pages/FakeProfile"]?.addFakeFriendById' : 'host';
 const output="const { React } = bunny.metro.common;\nlet host;\n"+gen(ast).code+"\nvar plugin = definePlugin({\n    start() {\n        host = bunny.plugin.cloudCordTools?.();\n        if (!("+compatible+")) throw new Error('Update CloudCord Mobile before enabling "+name+".');\n"+(toggle?'        host.setEnabled(true);\n':'')+"    },\n    SettingsComponent() { return host ? React.createElement("+component+") : null; },\n    stop() { "+(toggle?"host?.setEnabled(false); ":"")+"host = undefined; }\n});\n";
 write(path.join(folder,"index.js"),output);write(path.join(folder,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");repo[id]={version:manifest.version};
 console.log(name,output.length);
}
for(const [page,entries] of Object.entries(host)){
 let old=src(page);
 let api="\nexport function cloudCordToolBindings(id: string) {\n    switch (id) {\n        "+entries.join("\n        ")+"\n    }\n}\n";
 for(const t of ["profile","nitro","gift"])api=api.replace('case "cloudcord.fake'+t+'": return {','case "cloudcord.fake'+t+'": return { setEnabled: (value: boolean) => { if (isBuiltInEnabled("'+t+'") !== value) setBuiltInEnabled("'+t+'", value); },');
 const fresh=old.split("\nexport function cloudCordToolBindings(")[0].trimEnd()+"\n"+api;
 if(["FakeProfile"].includes(page)){
 const marker="cat > src/core/ui/settings/pages/"+page+"/index.tsx <<'TSX'\n",start=workflow.indexOf(marker)+marker.length,end=workflow.indexOf("\n          TSX",start);
 workflow=workflow.slice(0,start)+fresh.trimEnd().split("\n").map(s=>s?"          "+s:"").join("\n")+workflow.slice(end);
 }else write(pages+page+"/index.tsx",fresh);
}
write(wf,workflow);
const api="ios/runtime/src/lib/addons/plugins/api.ts";
let body=read(api).split("\nfunction cloudCordTools(")[0].trimEnd();
if(!body.includes("cloudCordTools:"))body=body.replace("        plugin: {","        plugin: {\n            cloudCordTools: () => cloudCordTools(id),");
write(api,body+"\n\nfunction cloudCordTools(id: string) {\n    const manifest = registeredPlugins.get(id);\n    if (!manifest || !(\"parentRepository\" in manifest) || manifest.parentRepository !== \"https://raw.githubusercontent.com/cloudcord-mod/plugins/main/\") return;\n    switch (id) {\n"+Object.entries(routes).map(([id,page])=>'        case "'+id+'": return require("@core/ui/settings/pages/'+page+'").cloudCordToolBindings(id);').join("\n")+"\n    }\n}\n");
write(path.join(target,"repo.json"),JSON.stringify(repo,null,2)+"\n");
