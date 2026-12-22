import { VdPluginManager } from "@core/vendetta/plugins";
import { isCorePlugin, isPluginInstalled, registeredPlugins } from "@lib/addons/plugins";
import { settings } from "@lib/api/settings";
import { findByStoreNameLazy } from "@metro";
import { Button, Text, TextInput } from "@metro/common/components";
import { useEffect, useState } from "react";
import { Alert, Linking, ScrollView } from "react-native";
import unifyBunnyPlugin from "../Plugins/models/bunny";
import unifyVdPlugin from "../Plugins/models/vendetta";

const root = "https://getcloudcord.com/v2/nimback/";
const users = findByStoreNameLazy("UserStore");
const installed = () => [
    ...Object.values(VdPluginManager.plugins).map(unifyVdPlugin),
    ...[...registeredPlugins.values()].filter(p => isPluginInstalled(p.id) && !isCorePlugin(p.id)).map(unifyBunnyPlugin)
];

let connection: {userId:string, session:string, expires:number} | undefined;
export default function NimBack() {
    const [code, setCode] = useState("");
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [now, tick] = useState(Date.now);
    const current = users.getCurrentUser()?.id;
    const active = connection && connection.userId === current && now < connection.expires ? connection : undefined;
    useEffect(() => {
        if (!active) return;
        const timer = setInterval(()=> {
            if (connection === active && (Date.now() >= active.expires || users.getCurrentUser()?.id !== active.userId)) connection = undefined;
            tick(Date.now());
        }, 5000);
        return () => clearInterval(timer);
    }, [active]);
    const disconnect = () => {
        connection = undefined;
        tick(Date.now());
        setStatus("Disconnected on this device.");
        if (active) void fetch(root+"disconnect",{method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({session:active.session,userId:active.userId})}).catch(()=>{});
    };
    async function run(action: "backup" | "restore") {
        const userId = users.getCurrentUser()?.id;
        if (busy) return;
        if (!userId) return setStatus("Sign in to Discord before syncing.");
        setBusy(true);
        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), 20000);
        try {
            const headers={"Content-Type":"application/json"};
            let session = active?.userId === userId ? active.session : undefined;
            if (!session) {
                const auth = await fetch(root+"session", {method:"POST",headers,signal:abort.signal,
                    body:JSON.stringify({code:code.trim(),userId})});
                const result = await auth.json();
                setCode("");
                if (!auth.ok || !result.session) return setStatus(result.error || "Get a new code.");
                if (users.getCurrentUser()?.id !== userId) return setStatus("Account changed. Get a new code.");
                session = result.session;
                connection = {userId,session:result.session,expires:Date.now()+900000};
                tick(Date.now());
            }
            const enabled = action === "backup" ? installed().filter(p=>p.isEnabled()).map(p=>p.id) : undefined;
            const response = await fetch(root + action, { method:"POST", signal:abort.signal,
                headers:{"Content-Type":"application/json"}, body:JSON.stringify({session,userId,enabled}) });
            const data = await response.json();
            if (users.getCurrentUser()?.id !== userId) return setStatus("Account changed. Get a new code.");
            if (response.status === 401) { connection = undefined; tick(Date.now()); }
            if (!response.ok) return setStatus(data.error || "Sync unavailable. Try again later.");
            setCode("");
            if (enabled && data.saved) return setStatus("Backed up "+enabled.length+" enabled plugins.");
            if (!Array.isArray(data.enabled)) throw new Error();
            const ids = new Set<string>(data.enabled);
            const matches = installed().filter(p=>ids.has(p.id));
            const pending = matches.filter(p=>!p.isEnabled());
            setStatus(matches.length+" installed of "+ids.size+" saved. "+pending.length+" to enable.");
            const installedIds = new Set(matches.map(p=>p.id));
            const missing = [...ids].filter(id=>!installedIds.has(id));
            const summary = [
                pending.length ? "Ready to restore\n"+pending.map(p=>p.name).join(", ") : "No plugins need enabling.",
                matches.length > pending.length ? "Already enabled\n"+matches.filter(p=>p.isEnabled()).map(p=>p.name).join(", ") : "",
                missing.length ? "Not installed · skipped\n"+missing.join(", ") : ""
            ].filter(Boolean).join("\n\n");
            if (!pending.length) return Alert.alert("Backup review",summary);
            Alert.alert("Backup review", summary, [
                {text:"Cancel",style:"cancel"},
                {text:"Restore plugins", onPress:async ()=>{
                    if (!connection || connection.userId !== userId || Date.now() >= connection.expires)
                        return setStatus("Connection expired. Connect again to restore.");
                    setBusy(true);
                    let count = 0;
                    try {
                        for (const plugin of pending) {
                            if (users.getCurrentUser()?.id !== userId || settings.safeMode?.enabled) break;
                            try { await plugin.toggle(true); if (plugin.isEnabled()) count++; } catch {}
                        }
                        setStatus("Enabled "+count+" of "+pending.length+" plugins.");
                    } finally { setBusy(false); }
                }}
            ]);
        } catch { setStatus("Could not reach NimBack. Try again later."); }
        finally { clearTimeout(timer); setBusy(false); }
    }
    const disabled = busy || (!active && !/^[a-f0-9]{20}$/.test(code.trim()));
    return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,gap:14,paddingBottom:60}}>
        <Text variant="heading-lg/semibold">NimBack</Text>
        <Text variant="text-md/normal">Save enabled mobile plugin IDs to your account. Restore only enables installed matches. Plugin settings and desktop backups stay separate.</Text>
        {active ? <>
            <Text variant="text-md/normal">Connected · {Math.ceil((active.expires-now)/60000)} min left</Text>
            <Button text="Disconnect" variant="secondary" disabled={busy} onPress={disconnect} />
        </> : <>
        <Text variant="text-sm/medium">One code lets you back up and restore plugins for 15 minutes.</Text>
        <Button text="Get a one-time Discord code" variant="secondary" onPress={()=>Linking.openURL(root+"connect").catch(()=>setStatus("Could not open your browser."))} />
        <TextInput accessibilityLabel="One-time NimBack code" autoCapitalize="none" autoCorrect={false} placeholder="Paste code within 3 minutes" value={code} onChange={setCode} />
        </>}
        <Button text="Back up plugins" variant="secondary" disabled={disabled} onPress={()=>Alert.alert("Replace mobile backup?", "This saves your current enabled plugin list.", [{text:"Cancel"},{text:"Back up",onPress:()=>run("backup")}])} />
        <Button text="Review backup" variant="secondary" disabled={disabled || !!settings.safeMode?.enabled} onPress={()=>run("restore")} />
        <Text variant="text-sm/medium">{busy?"Syncing…":status}</Text>
    </ScrollView>;
}
