import NimBack from "./NimBack";
import { VdPluginManager } from "@core/vendetta/plugins";
import { useProxy } from "@core/vendetta/storage";
import { findAssetId } from "@lib/api/assets";
import { showToast } from "@lib/ui/toasts";
import { Text, TableRowGroup, TableRow } from "@metro/common/components";
import { Button, Panel, Section } from "@core/ui/settings/components/ProfileStudio";
import { NavigationNative } from "@metro/common";
import { useState } from "react";
import { ScrollView, Image, View } from "react-native";

const PLUGIN_URL = "https://revenge.nexpid.xyz/cloud-sync/";

const NIMBACK_ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAASmSURBVHhe7d3Pa1RXFAfw73kz2iYZnFkkdRAXXVgolkLs1NJF7UToor8gKZiE0Jau+gdIcCFY+ge4kEAhi66CSkid0o2EKZ2A02U1VFC0iywqSIhG2o4kNjqTOV0kj47nvjc/33jfy5wPZHPOkMD55r1775vFA5RSSvUqkoWWZbPx5ObBEQCjBKQZSBP4MECvyo9GG/8JYA3AGoPug7GUSvTl7xXntuQnW9F2AMnj48Oo0jQRPgWQkv1ewMAGgQvMzkxpeeGa7Dej5QAOHDt1xInReYDGZK/HXavS9pnH13+8IRv1tBRAKjNxDsC3IMRlT+1g4LvSwIPTKBYrsuelqQCGjo4nnvXRLBG+kD3lgblQQXxqY3n+kWxJDQMYOjqeKPfjF4DelT1V1x/7iE+uX7+yJhu1HFmQnvXRrA6/La+XmeaRzda9XdcNIJWZOKe3nY6MpDZfmZXFWr63oAPHTh1xHOeuLridY6aTfttU3yvAidF5HX4wCHxB1lyeASSPjw/rPj9AhOFkZsJznp4BoErTsqQ6RPCcqbkGZLPx1ObB9V59vNBNFY4NybOBcQXsPljT4XdBjLeN25ARAIBRWVDBIIc/kTUjAALSsqYCwnRYlowAuMcDuPXrwnM/QfKarRHAzpcpqhuIYMzWCGDvfZMVbh4BqBdJA7BMA7DMOAmn3p5gWduLOt3hvPn+pCw15Z8bPzw3c70CLNMALNMALOvZNcCPXBvavdf70TUgZDQAyzQAyzQAyzQAy0K7C/r+cmcnVenrz4PdzbRLd0EhE+kACvlFFPKLshwpkQ2gkF/EwsU5LFyci3QIkQzAHb4ryiFELgA5fFdUQ4hUAH7Dd0UxhMgE0Gj4rqiFEIkAmh2+K0ohhD6AVofvikoIL/wk3MoJt93h15r88it88OHHsuyr2yfmyJyEgxg+InAlhDKAoIbvCnMIoQsg6OG7whpCqNcAL43u0d3+/Z2KzBrQKzQAyzQAyzQAyzQAyzQAyzQAywI/B3S6D2+k0T7d9t9vRM8BIaMBWKYBWKYBWKYBWKYBWKYBWBa5c4Bteg7YYzQAyzQAyzQAyzQAywLfBan6dBcUMkYAzLgva6p7jACIWAPoFobxNg0jgN13ZanuMGbrEQAZH1LBYI+7ixEAM36WNRUUWpIVI4BUoi/PwIasq87FnHJO1owA7hXntghckHXVIcbNv377qfEtCACYnRlZU51hhz1n6hnA7ht/PN/6o9qyUup/eEkW4RcAAFRp+4ysqfYwV8/6vVsyJguup6t3V1869MYgAe/Inmoeg6+WlnPfyLrL9woAgNLAg9NgXZDbxcy39z/BlKzXqhsAisVKBfEpACuypRpgrHGVP1u/c6Xulr5+AAA2lucf7SM+oYty85j5drVaPfH491zDf1zfNaDWk9U7G1uvDV5+uTxwCKC3ZF/9j8FX9/+Lj/6+lWvqkY7xhUwjyczkCIEvgDAsez1uhbl6trScM0679bQcgCuZmRgDYZqA92SvpzBussMzpf6Hl/y2mvW0HYArkZkajPH2GBweJaY0A2mvtwXtCTvP89d2nmrSUswp57weLyillFLN+A+54p/RvS761wAAAABJRU5ErkJggg==";

function CommunitySync() {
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

export default function StoreCloud() {
    const [community, setCommunity] = useState(false);
    return <View style={{flex:1}}>
        <View style={{padding:16}}>
            <TableRowGroup title="Providers">
                <TableRow label="NimBack" subLabel="CloudCord • Mobile plugin backups" onPress={()=>setCommunity(false)}
                    icon={<Image style={{width:28,height:28}} resizeMode="contain" source={{uri:NIMBACK_ICON}} />} trailing={community?undefined:<TableRow.TrailingText text="Selected" />} />
                <TableRow label="CloudSync" subLabel="by nexpid" onPress={()=>setCommunity(true)}
                    trailing={community?<TableRow.TrailingText text="Selected" />:undefined} />
            </TableRowGroup>
        </View>
        {community?<CommunitySync />:<NimBack />}
    </View>;
}

export function cloudCordToolBindings(id: string) {
    switch (id) {
        case "cloudcord.cloudsync": return { get Button() { return Button; }, get Image() { return Image; }, get NIMBACK_ICON() { return NIMBACK_ICON; }, get NavigationNative() { return NavigationNative; }, get NimBack() { return NimBack; }, get PLUGIN_URL() { return PLUGIN_URL; }, get Panel() { return Panel; }, get ScrollView() { return ScrollView; }, get Section() { return Section; }, get TableRow() { return TableRow; }, get TableRowGroup() { return TableRowGroup; }, get Text() { return Text; }, get VdPluginManager() { return VdPluginManager; }, get View() { return View; }, get findAssetId() { return findAssetId; }, get showToast() { return showToast; }, get useProxy() { return useProxy; }, get useState() { return useState; }, modules: {} };
    }
}
