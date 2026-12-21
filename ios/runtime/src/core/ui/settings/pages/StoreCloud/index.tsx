import { VdPluginManager } from "@core/vendetta/plugins";
import { useProxy } from "@core/vendetta/storage";
import { findAssetId } from "@lib/api/assets";
import { showToast } from "@lib/ui/toasts";
import { Text } from "@metro/common/components";
import { Button, Panel, Section } from "@core/ui/settings/components/ProfileStudio";
import { NavigationNative } from "@metro/common";
import { useState } from "react";
import { ScrollView } from "react-native";

const PLUGIN_URL = "https://revenge.nexpid.xyz/cloud-sync/";

export default function StoreCloud() {
    useProxy(VdPluginManager.plugins);
    const navigation = NavigationNative.useNavigation();

    const [busy, setBusy] = useState(false);
    const plugin = VdPluginManager.plugins[PLUGIN_URL];
    const SettingsComponent = plugin?.enabled ? VdPluginManager.getSettings(PLUGIN_URL) : null;

    async function enableStoreCloud() {
        if (busy) return;
        setBusy(true);
        try {
            if (!plugin) await VdPluginManager.installPlugin(PLUGIN_URL, true);
            else if (!plugin.enabled) await VdPluginManager.startPlugin(PLUGIN_URL);
            showToast("CloudSync is ready", findAssetId("Check"));
        } catch (error: any) {
            console.error("[CloudCord] CloudSync failed", error);
            showToast(error?.message ?? "CloudSync failed");
        } finally {
            setBusy(false);
        }
    }

    return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ width: "100%", maxWidth: 960, alignSelf: "center", padding: 16, gap: 16 }}>
        <Text variant="heading-lg/bold" style={{ textAlign: "center" }}>CloudSync</Text>
        <Panel>
            <Section title="Sync and backups" description="Manage synced settings and backups across your devices.">
                <Button label={SettingsComponent ? "Open sync settings" : busy ? "Enabling…" : "Enable CloudSync"}
                    primary disabled={busy}
                    onPress={() => {
                        if (SettingsComponent) navigation.push("PUPU_CUSTOM_PAGE", { title: "Sync settings", render: () => <SettingsComponent /> });
                        else void enableStoreCloud();
                    }} />
            </Section>
        </Panel>
    </ScrollView>;
}

export function cloudCordToolBindings(id: string) {
    switch (id) {
        case "cloudcord.cloudsync": return { get Button() { return Button; }, get NavigationNative() { return NavigationNative; }, get PLUGIN_URL() { return PLUGIN_URL; }, get Panel() { return Panel; }, get ScrollView() { return ScrollView; }, get Section() { return Section; }, get Text() { return Text; }, get VdPluginManager() { return VdPluginManager; }, get findAssetId() { return findAssetId; }, get showToast() { return showToast; }, get useProxy() { return useProxy; }, get useState() { return useState; }, modules: {} };
    }
}
