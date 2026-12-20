import AddonsHero from "@core/ui/components/AddonsHero";
import { isSafeMode, requestDiscordReload, toggleSafeMode } from "@core/debug/safeMode";
import { Strings } from "@core/i18n";
import { PupuIcon } from "@core/ui/settings";
import About from "@core/ui/settings/pages/General/About";
import { useProxy } from "@core/vendetta/storage";
import { findAssetId } from "@lib/api/assets";
import { getDebugInfo } from "@lib/api/debug";
import { BundleUpdaterManager } from "@lib/api/native/modules";
import { fetchRuntimeUpdate } from "@lib/api/native/runtimeUpdates";
import { settings } from "@lib/api/settings";
import { openAlert } from "@lib/ui/alerts";
import { GITHUB } from "@lib/utils/constants";
import { showToast } from "@lib/ui/toasts";
import { NavigationNative } from "@metro/common";
import { AlertActionButton, AlertActions, AlertModal, Stack, TableRow, TableRowGroup, TableSwitchRow } from "@metro/common/components";
import { useEffect, useRef, useState } from "react";
import { Linking, Platform, ScrollView } from "react-native";

let offeredModePicker = false;

function openModePicker(onChoose: (advanced: boolean) => void) {
    const chooseMode = (developer: boolean) => {
        settings.customProfileDeveloperMode = developer;
        settings.cloudcordModeChosen = true;
        onChoose(developer);
    };

    openAlert("cloudcord-layout-mode", <AlertModal
        title="Which mode do you want?"
        content={"Simple keeps CloudCord, Plugins, Themes and Fonts easy to find. Configure tools from their plugin cards.\n\nDeveloper keeps the existing layout with advanced tabs and tools. You can switch anytime from the CloudCord tab."}
        actions={<AlertActions>
            <AlertActionButton text="Simple" variant="primary" onPress={() => chooseMode(false)} />
            <AlertActionButton text="Developer" variant="secondary" onPress={() => chooseMode(true)} />
        </AlertActions>}
    />);
}

export default function General() {
    useProxy(settings);
    const [advanced, setAdvanced] = useState(settings.customProfileDeveloperMode === true);

    useEffect(() => {
        if (settings.cloudcordModeChosen || offeredModePicker) return;
        offeredModePicker = true;
        openModePicker(setAdvanced);
    }, []);

    const debugInfo = getDebugInfo();

    const navigation = NavigationNative.useNavigation();
    const canFetchRuntime = typeof BundleUpdaterManager?.checkForUpdates === "function"
        || typeof BundleUpdaterManager?.download === "function";
    const updating = useRef(false);
    const [updateStatus, setUpdateStatus] = useState("");
    const updateDescription = canFetchRuntime
        ? updateStatus || "Check for and download the latest CloudCord update."
        : "In-app updates require a newer CloudCord loader.";

    const runUpdate = async () => {
        if (!canFetchRuntime || updating.current) return;
        updating.current = true;
        setUpdateStatus("Checking for updates…");
        try {
            const updated = await fetchRuntimeUpdate(BundleUpdaterManager);
            setUpdateStatus(updated === false
                ? "CloudCord is up to date."
                : "Update downloaded. Restart Discord to apply it.");
        } catch (error) {
            const detail = error instanceof Error ? error.message : "Please try again.";
            setUpdateStatus("Update failed. " + detail);
            showToast("CloudCord update failed");
        } finally {
            updating.current = false;
        }
    };

    return (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ width: "100%", maxWidth: 960, alignSelf: "center", paddingBottom: 40 }}>
            <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
                <AddonsHero title="CloudCord" />
                <TableRowGroup title="Basic">
                    <TableRow label={advanced ? "Open Tools" : "Tools in Plugins"} arrow
                        subLabel={advanced ? "Open your advanced tools." : "Search for FakeRoles, FakeProfile or CloudSync and tap the wrench."}
                        icon={<TableRow.Icon source={findAssetId("WrenchIcon")!} />}
                        onPress={() => navigation.push("PUPU_CUSTOM_PAGE", {
                            title: advanced ? "Tools" : "Plugins",
                            render: () => {
                                const Page = advanced ? require("@core/ui/settings/pages/Tools").default : require("@core/ui/settings/pages/Plugins").default;
                                return <Page />;
                            }
                        })} />
                    <TableRow label="Layout mode" subLabel={advanced ? "Switch to Simple to manage tools from Plugins." : "Switch to Developer for advanced tabs and tools."} arrow onPress={() => openModePicker(setAdvanced)}
                        trailing={<TableRow.TrailingText text={advanced ? "Developer" : "Simple"} />} />
                    <TableRow label="CloudCord version" icon={<TableRow.Icon source={{ uri: PupuIcon }} />}
                        trailing={<TableRow.TrailingText text="1.5" />} />
                    <TableRow
                        label={"Discord"}
                        icon={<TableRow.Icon source={findAssetId("Discord")!} />}
                        trailing={<TableRow.TrailingText text={`${debugInfo.discord.version} (${debugInfo.discord.build})`} />}
                    />
                    <TableRow
                        arrow
                        label={Strings.ABOUT}
                        icon={<TableRow.Icon source={findAssetId("CircleInformationIcon-primary")!} />}
                        onPress={() => navigation.push("PUPU_CUSTOM_PAGE", {
                            title: Strings.ABOUT,
                            render: () => <About />,
                        })}
                    />
                </TableRowGroup>
                <TableRowGroup title="Getting started">
                    <TableRow label="Customize your first profile" arrow
                        subLabel="Choose a name style, banner and decorations."
                        onPress={() => navigation.push("PUPU_CUSTOM_PAGE", { title: "Custom Profile", render: () => {
                            const Profile = require("@core/ui/settings/pages/FakeProfile").default;
                            return <Profile initialTab="profile" />;
                        } })} />
                    <TableRow label={Platform.OS === "ios" ? "iPhone and iPad guide" : "Android guide"} arrow
                        subLabel="Open the setup tutorial in CloudCord’s Discord."
                        onPress={() => {
                            const thread = Platform.OS === "ios" ? "1565695086623465563" : "1564239693317410866";
                            Linking.openURL("https://discord.com/channels/1517960356180529162/" + thread)
                                .catch(() => showToast("Open Tutorials in the CloudCord server."));
                        }} />
                </TableRowGroup>
                <TableRowGroup title={Strings.LINKS}>
                    <TableRow
                        arrow={true}
                        label={Strings.DISCORD_SERVER}
                        icon={<TableRow.Icon source={findAssetId("Discord")!} />}
                        onPress={() => Linking.openURL("https://discord.gg/EBEZJ84zBT")}
                    />
                    <TableRow
                        arrow={true}
                        label="Website"
                        icon={<TableRow.Icon source={findAssetId("GlobeIcon") || findAssetId("CircleInformationIcon-primary")} />}
                        onPress={() => Linking.openURL("https://getcloudcord.com")}
                    />
                    <TableRow
                        arrow={true}
                        label={Strings.GITHUB}
                        icon={<TableRow.Icon source={findAssetId("img_account_sync_github_white")!} />}
                        onPress={() => Linking.openURL(GITHUB)}
                    />
                </TableRowGroup>
                <TableRowGroup title="Updates">
                    {canFetchRuntime && (globalThis as any).__CLOUDCORD_ORIGINAL_RAIN__ && <TableSwitchRow
                        label="Auto-update"
                        subLabel="Check every five minutes. Saved updates apply after Discord restarts."
                        value={(settings as any).cloudcordAutoUpdate !== false}
                        onValueChange={(value: boolean) => (settings as any).cloudcordAutoUpdate = value}
                    />}
                    <TableRow label="Update" subLabel={updateDescription}
                        icon={<TableRow.Icon source={findAssetId("RetryIcon")!} />}
                        onPress={canFetchRuntime ? runUpdate : undefined} />
                    <TableRow
                        label={(globalThis as any).__CLOUDCORD_ORIGINAL_RAIN__ ? "Update runtime & restart" : Strings.RELOAD_DISCORD}
                        icon={<TableRow.Icon source={findAssetId("RetryIcon")!} />}
                        onPress={requestDiscordReload}
                    />
                </TableRowGroup>
                <TableRowGroup title="Troubleshooting">
                    {(settings.cloudcordSectionHidden || !!settings.cloudcordHiddenTabs?.length) && <TableRow
                        label="Show hidden tabs"
                        subLabel="Restore the tabs for your current layout without changing their order."
                        onPress={() => {
                            settings.cloudcordSectionHidden = false;
                            settings.cloudcordHiddenTabs = [];
                            showToast("CloudCord tabs restored");
                        }}
                    />}
                    <TableSwitchRow
                        label={"Safe Mode"}
                        subLabel={"Load CloudCord without loading add-ons"}
                        icon={<TableRow.Icon source={findAssetId("ShieldIcon")!} />}
                        value={isSafeMode()}
                        onValueChange={(to: boolean) => {
                            toggleSafeMode({ to, reload: false });
                            openAlert(
                                "bunny-reload-safe-mode",
                                <AlertModal
                                    title="Reload now?"
                                    content={!to ? "All add-ons will load normally." : "All add-ons will be temporarily disabled upon reload."}
                                    actions={<AlertActions>
                                        <AlertActionButton
                                            text="Reload Now"
                                            variant="destructive"
                                            onPress={requestDiscordReload}
                                        />
                                        <AlertActionButton text="Later" variant="secondary" />
                                    </AlertActions>}
                                />
                            );
                        }}
                    />
                </TableRowGroup>
                {advanced && <TableRowGroup title="Advanced">
                    <TableRow label="Developer options" arrow
                        icon={<TableRow.Icon source={findAssetId("WrenchIcon")!} />}
                        onPress={() => navigation.push("PUPU_CUSTOM_PAGE", { title: "Developer options", render: () => {
                            const Developer = require("@core/ui/settings/pages/Developer").default;
                            return <Developer />;
                        } })} />
                    <TableRow label="Runtime build" subLabel={String((globalThis as any).__CLOUDCORD_RUNTIME_REVISION__ ?? debugInfo.bunny.version).slice(0, 12)} />
                    {settings.cloudcordDiagnosticsEnabled === true && <TableRow arrow label="Diagnostics" subLabel="Runtime status and troubleshooting"
                        onPress={() => navigation.push("PUPU_CUSTOM_PAGE", { title: "Diagnostics", render: () => {
                            const Diagnostics = require("@core/ui/settings/pages/Diagnostics").default;
                            return <Diagnostics />;
                        } })} />}
                    <TableSwitchRow
                        label="Show diagnostics"
                        subLabel="Show troubleshooting tools and capture options"
                        icon={<TableRow.Icon source={findAssetId("WrenchIcon")!} />}
                        value={settings.cloudcordDiagnosticsEnabled === true}
                        onValueChange={(value: boolean) => settings.cloudcordDiagnosticsEnabled = value}
                    />

                    <TableSwitchRow
                        label="Collapse CloudCord in settings"
                        subLabel="Keeps the CloudCord tab available so you can restore the other tabs."
                        icon={<TableRow.Icon source={findAssetId("SettingsIcon") || findAssetId("WrenchIcon")} />}
                        value={settings.cloudcordSectionHidden ?? false}
                        onValueChange={(value: boolean) => settings.cloudcordSectionHidden = value}
                    />
                    <TableSwitchRow
                        label={Strings.SETTINGS_ACTIVATE_DISCORD_EXPERIMENTS}
                        subLabel={Strings.SETTINGS_ACTIVATE_DISCORD_EXPERIMENTS_DESC}
                        icon={<TableRow.Icon source={findAssetId("WrenchIcon")!} />}
                        value={settings.enableDiscordDeveloperSettings}
                        onValueChange={(v: boolean) => {
                            settings.enableDiscordDeveloperSettings = v;
                        }}
                    />
                </TableRowGroup>}
            </Stack>
        </ScrollView>
    );
}
