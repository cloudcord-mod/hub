import { AddonSwitch } from "@core/ui/components/AddonCard";
import { settings } from "@lib/api/settings";
import AddonsHero, { CatalogFilters } from "@core/ui/components/AddonsHero";
import { VdPluginManager } from "@core/vendetta/plugins";
import { useProxy } from "@core/vendetta/storage";
import { findAssetId } from "@lib/api/assets";
import { dismissAlert, openAlert } from "@lib/ui/alerts";
import { AlertActionButton } from "@lib/ui/components/wrappers";
import { showToast } from "@lib/ui/toasts";
import safeFetch from "@lib/utils/safeFetch";
import { clipboard, NavigationNative, React } from "@metro/common";
import { AlertActions, AlertModal, Button, Card, FlashList, IconButton, Stack, Text } from "@metro/common/components";
import Search from "@ui/components/Search";
import { Image, Share, View } from "react-native";

const pluginIndex = "https://raw.githubusercontent.com/Purple-EyeZ/Plugins-List/refs/heads/main/src/plugins-data.json";
const priority = ["Clean URLs", "Better Chat Buttons", "NoAutoReplyMention", "Read All",
    "PlatformIndicators", "Use System Emoji", "Gif Categories", "No typing"];
const statusPriority: Readonly<Record<string, number>> = { working: 3, unknown: 2, warning: 1, broken: 0 };
const utilityWords = /accessibility|contrast|search|notification|privacy|filter|shortcut|translate|caption|clipboard/i;

function recommendationPoints(addon: PluginData) {
    const pick = priority.indexOf(addon.name);
    return (statusPriority[addon.status ?? "unknown"] ?? statusPriority.unknown) * 100
        + (addon.warningMessage ? -25 : 0)
        + (pick === -1 ? 0 : 30 - pick)
        + (utilityWords.test(addon.name + " " + addon.description) ? 10 : 0)
        + (addon.description ? 1 : 0);
}
const rankingsUrl = "https://raw.githubusercontent.com/cloudcord-mod/hub/main/assets/community-plugin-rankings.json";
type Ranking = "Popular" | "Trending";

function parseRankings(value: unknown): Record<Ranking, string[]> {
    const lists = value as Partial<Record<Ranking, unknown>> | null;
    const read = (key: Ranking) => {
        const list = lists?.[key];
        return Array.isArray(list) ? [...new Set(list.slice(0, 50).map(pluginDirectory).filter((url): url is string => Boolean(url)))] : [];
    };
    return { Popular: read("Popular"), Trending: read("Trending") };
}

interface PluginData {
    name: string;
    description: string;
    authors: string[];
    installUrl: string;
    sourceUrl?: string;
    status?: string;
    warningMessage?: string;
}

function pluginDirectory(value: unknown) {
    if (typeof value !== "string" || value.length > 2048 || /[\s\\]/.test(value) || !/^https:\/\//i.test(value)) return;
    try {
        const url = new URL(value);
        if (url.username || url.password || url.search || url.hash) return;
        url.pathname = url.pathname.replace(/\/+$/, "") + "/";
        return url.href;
    } catch { /* Invalid catalog entry. */ }
}

function parsePluginIndex(value: unknown): PluginData[] {
    const rows = Array.isArray(value) ? value
        : (value as { OFFICIAL_PLUGINS?: unknown; } | null)?.OFFICIAL_PLUGINS;
    if (!Array.isArray(rows)) throw new Error("The plugin catalog returned an invalid list.");

    const results = new Map<string, PluginData>();
    for (const row of rows) {
        const installUrl = pluginDirectory(row?.installUrl);
        if (!installUrl || results.has(installUrl) || typeof row?.name !== "string" || !row.name.trim()) continue;
        results.set(installUrl, {
            name: row.name.trim(),
            description: typeof row.description === "string" ? row.description : "",
            authors: Array.isArray(row.authors) ? row.authors.filter((author: unknown) => typeof author === "string") : [],
            installUrl,
            sourceUrl: typeof row.sourceUrl === "string" && /^https:\/\/[^ \t\r\n]+$/i.test(row.sourceUrl) ? row.sourceUrl : undefined,
            status: typeof row.status === "string" ? row.status.trim().toLowerCase() : undefined,
            warningMessage: typeof row.warningMessage === "string" ? row.warningMessage.trim() : undefined,
        });
    }
    return [...results.values()];
}

function PluginCard({ addon, installed, busy, popular, recommended, change }: {
    addon: PluginData;
    installed: boolean;
    busy: boolean;
    popular: boolean;
    recommended?: number;
    change(addon: PluginData, remove: boolean): Promise<void>;
}) {
    const navigation = NavigationNative.useNavigation();
    const [toggling, setToggling] = React.useState(false);
    const Settings = installed ? VdPluginManager.getSettings(addon.installUrl) : undefined;
    const confirm = () => {
        if (installed || (addon.status === "working" && !addon.warningMessage)) {
            void change(addon, installed);
            return;
        }
        const key = "plugin-catalog-install";
        openAlert(key, <AlertModal title={"Install " + addon.name + "?"}
            content={addon.warningMessage || "This plugin may be untested. Community plugins run code in your client."}
            actions={<AlertActions>
                <AlertActionButton text="Install" variant="primary" onPress={() => {
                    dismissAlert(key);
                    void change(addon, false);
                }} />
                <AlertActionButton text="Cancel" variant="secondary" onPress={() => dismissAlert(key)} />
            </AlertActions>} />);
    };
    const copy = async (url: string) => {
        try {
            await clipboard.setString(url);
            showToast("Link copied", findAssetId("CheckIcon"));
        } catch {
            showToast("Couldn't copy the link", findAssetId("CircleXIcon-primary"));
        }
    };
    const status = addon.status === "working" ? "Reported working" : addon.status === "warning" ? "May have issues"
        : addon.status === "broken" ? "Reported broken" : "Status unknown";
    return <Card>
        <Stack spacing={12}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Image source={findAssetId("PuzzlePieceIcon") || findAssetId("AppsIcon")} style={{ width: 18, height: 18 }} />
                <Text variant="heading-lg/semibold" style={{ flex: 1 }}>{addon.name}</Text>
                <IconButton icon={findAssetId("MoreHorizontalIcon")} size="sm" variant="secondary"
                    accessibilityLabel={`Actions for ${addon.name}`} onPress={() => {
                        const key = "community-plugin-actions";
                        const close = () => dismissAlert(key);
                        openAlert(key, <AlertModal title={addon.name} content={addon.description || "Plugin actions"}
                            actions={<AlertActions>
                                {Settings && <AlertActionButton text="Configure" variant="primary" onPress={() => {
                                    close();
                                    navigation.push("PUPU_CUSTOM_PAGE", { title: addon.name, render: () => <Settings /> });
                                }} />}
                                <AlertActionButton text="Copy plugin link" variant="secondary" onPress={() => { close(); void copy(addon.installUrl); }} />
                                {addon.sourceUrl && <AlertActionButton text="Copy source link" variant="secondary" onPress={() => { close(); void copy(addon.sourceUrl!); }} />}
                                {installed && <AlertActionButton text="Uninstall" variant="secondary" onPress={() => { close(); confirm(); }} />}
                                <AlertActionButton text="Done" variant="secondary" onPress={close} />
                            </AlertActions>} />);
                    }} />
            </View>
            {(popular || recommended) && <View style={{ alignSelf: "flex-start", backgroundColor: "#173D59",
                borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 }}>
                <Text variant="text-xs/bold" style={{ color: "#BDE6FF" }}>{popular ? "Popular" : "Recommended #" + recommended}</Text>
            </View>}
            <Text variant="text-sm/medium" color="text-muted">
                {[addon.authors.join(", "), status, installed ? "Installed" : ""].filter(Boolean).join(" · ")}
            </Text>
            {!!addon.description && <Text variant="text-md/medium">{addon.description}</Text>}
            {!!addon.warningMessage && <Text variant="text-sm/medium" color="text-muted">{addon.warningMessage}</Text>}
            <View style={{ alignItems: "flex-end" }}>
                {installed ? <AddonSwitch label={addon.name} value={VdPluginManager.plugins[addon.installUrl]?.enabled === true}
                    disabled={busy || toggling || !!settings.safeMode?.enabled}
                    onChange={async enabled => {
                        setToggling(true);
                        try {
                            if (enabled) await VdPluginManager.startPlugin(addon.installUrl);
                            else VdPluginManager.stopPlugin(addon.installUrl);
                        } catch { showToast("Couldn’t change plugin state"); }
                        finally { setToggling(false); }
                    }} /> : <Button size="sm" text="Install" variant="primary" loading={busy} disabled={busy} onPress={confirm} />}
            </View>
        </Stack>
    </Card>;
}

export default function BrowserPage() {
    const library = useProxy(VdPluginManager.plugins);
    useProxy(settings);
    const [plugins, setPlugins] = React.useState<PluginData[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");
    const [search, setSearch] = React.useState("");
    const [workingOnly, setWorkingOnly] = React.useState(false);
    const [status, setStatus] = React.useState<"All" | "Enabled" | "Disabled">("All");
    const [alphabetical, setAlphabetical] = React.useState(false);
    const [section, setSection] = React.useState<"Recommended" | "All" | Ranking>("Recommended");
    const [rankings, setRankings] = React.useState<Record<Ranking, string[]>>({ Popular: [], Trending: [] });
    const [busyIds, setBusyIds] = React.useState<Set<string>>(() => new Set());
    const actions = React.useRef(new Set<string>());
    const refreshing = React.useRef(false);

    const refresh = async () => {
        if (refreshing.current) return;
        refreshing.current = true;
        setLoading(true);
        setError("");
        try { setPlugins(parsePluginIndex(await (await safeFetch(pluginIndex)).json())); }
        catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); }
        finally {
            refreshing.current = false;
            setLoading(false);
        }
    };
    React.useEffect(() => { void refresh(); }, []);
    React.useEffect(() => {
        let active = true;
        void safeFetch(rankingsUrl).then(response => response.json()).then(value => {
            if (active) setRankings(parseRankings(value));
        }).catch(() => {});
        return () => { active = false; };
    }, []);

    async function change(addon: PluginData, remove: boolean) {
        const id = addon.installUrl;
        if (actions.current.has(id)) return;
        actions.current.add(id);
        setBusyIds(new Set(actions.current));
        try {
            if (remove) await VdPluginManager.removePlugin(id);
            else await VdPluginManager.installPlugin(id);
            showToast((remove ? "Uninstalled " : "Installed ") + addon.name, findAssetId("CheckIcon"));
        } catch (failure) {
            showToast(failure instanceof Error ? failure.message : String(failure), findAssetId("CircleXIcon-primary"));
        } finally {
            actions.current.delete(id);
            setBusyIds(new Set(actions.current));
        }
    }

    const popularIds = React.useMemo(() => new Set(rankings.Popular), [rankings.Popular]);
    const cardState = React.useMemo(() => ({ busyIds, popularIds }), [busyIds, popularIds]);
    const query = search.trim().toLowerCase();
    const recommendations = React.useMemo(() => {
        const sorted = plugins.map(addon => ({ addon, points: recommendationPoints(addon) }))
            .sort((a, b) => b.points - a.points || a.addon.name.localeCompare(b.addon.name));
        return new Map(sorted.map(({ addon }, index) => [addon.installUrl, index + 1]));
    }, [plugins]);
    const rank = (addon: PluginData) => section === "Recommended" ? recommendations.get(addon.installUrl)!
        : section === "All" ? -1 : rankings[section].indexOf(addon.installUrl);
    const shown = plugins.filter(addon =>
        (query ? section === "All" || section === "Recommended" || rank(addon) >= 0 : section === "All" || rank(addon) >= 0)
        && (!workingOnly || addon.status === "working" || Boolean(library[addon.installUrl]))
        && (status === "All" || (status === "Enabled" ? library[addon.installUrl]?.enabled === true : library[addon.installUrl]?.enabled === false))
        && (!query || [addon.name, addon.description, ...addon.authors].some(value => value.toLowerCase().includes(query))));
    if (alphabetical) shown.sort((a, b) => a.name.localeCompare(b.name));
    else if (section === "Recommended" || (section !== "All" && !query)) shown.sort((a, b) => rank(a) - rank(b));
    else shown.reverse();
    const enabled = plugins.filter(addon => library[addon.installUrl]?.enabled === true);

    async function shareEnabled() {
        try {
            await Share.share({ message: "CloudCord Community Plugins I use\n" + enabled.map(addon => addon.name + " — " + addon.installUrl).join("\n") });
        } catch {
            showToast("Couldn't open the share menu");
        }
    }

    const header = <View style={{ paddingTop: 24, paddingBottom: 12, gap: 10 }}>
            <View style={{ marginBottom: 14 }}><AddonsHero title="Community plugins" /></View>
            <CatalogFilters options={["All", "Enabled", "Disabled"]} selected={status} onChange={setStatus} />
            <Search placeholder="Search plugins or authors" isRound onChangeText={setSearch} />
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {(["Recommended", "Popular", "Trending", "All"] as const).map(tab =>
                    <Button key={tab} size="md" text={tab} variant={section === tab ? "primary" : "secondary"} onPress={() => setSection(tab)} />)}
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                <Button size="md" text="Working only" variant={workingOnly ? "primary" : "secondary"} onPress={() => setWorkingOnly(value => !value)} />

                <Button size="md" text="Sort A–Z" variant={alphabetical ? "primary" : "secondary"} onPress={() => setAlphabetical(value => !value)} />
            </View>

            {!loading && <Text variant="text-sm/medium" color="text-muted">
                {shown.length} of {plugins.length} plugins
            </Text>}
            {!!enabled.length && <Button size="sm" text="Share enabled community plugins" variant="tertiary" onPress={() => void shareEnabled()} />}
            {!!error && <View style={{ gap: 6 }}>
                <Text variant="text-sm/medium" color="text-muted">{error}</Text>
                <Button size="sm" text="Try again" variant="secondary" onPress={() => void refresh()} />
            </View>}
        </View>;

    return <View style={{ flex: 1, width: "100%", maxWidth: 840, alignSelf: "center" }}>
        <FlashList
            ListHeaderComponent={header}
            keyboardShouldPersistTaps="handled"
            data={shown}
            extraData={cardState}
            refreshing={loading}
            onRefresh={() => void refresh()}
            estimatedItemSize={168}
            keyExtractor={(addon: PluginData) => addon.installUrl}
            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 48 }}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            ListEmptyComponent={!error && <Text variant="text-md/medium" color="text-muted" style={{ padding: 24, textAlign: "center" }}>
                {loading ? "Loading plugins…" : (section === "Popular" || section === "Trending") && !rankings[section].length
                    ? "No community rankings yet." : "No plugins match these filters."}
            </Text>}
            renderItem={({ item }: { item: PluginData; }) =>
                <PluginCard addon={item} installed={Boolean(library[item.installUrl])} busy={busyIds.has(item.installUrl)} popular={popularIds.has(item.installUrl)} recommended={section === "Recommended" && item.status === "working" && !item.warningMessage ? recommendations.get(item.installUrl) : undefined} change={change} />}
        />
    </View>;
}
