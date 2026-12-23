import { ScrollView, View } from "react-native";
import { showConfirmationAlert } from "@core/vendetta/alerts";
import { clipboard, NavigationNative } from "@metro/common";
import { Button, Stack, TextInput } from "@metro/common/components";
import { useState } from "react";
import { Strings } from "@core/i18n";
import type { CardWrapper } from "@core/ui/components/AddonCard";
import AddonPage from "@core/ui/components/AddonPage";
import { type CxAddonRow, useCxAddonRows } from "@core/ui/settings/pages/CxExtensions";
import { AddonActions, CxAddonCard, useAddonReview } from "@core/ui/settings/pages/CxExtensions/AddonCard";
import PluginCard, { BuiltInPluginCard } from "@core/ui/settings/pages/Plugins/components/PluginCard";
import { VdPluginManager } from "@core/vendetta/plugins";
import { useProxy } from "@core/vendetta/storage";
import { installPlugin, updateRepository, isCorePlugin, isPluginInstalled, pluginSettings, registeredPlugins, corePluginInstances } from "@lib/addons/plugins";
import { Author } from "@lib/addons/types";
import { findAssetId } from "@lib/api/assets";
import { settings } from "@lib/api/settings";
import { CX_CATALOG_CATEGORIES, searchCxCatalog } from "@lib/api/cx";
import { useObservable } from "@lib/api/storage";
import { showToast } from "@lib/ui/toasts";
import { BUNNY_PROXY_PREFIX, VD_PROXY_PREFIX } from "@lib/utils/constants";
import { lazyDestructure } from "@lib/utils/lazy";
import { findByProps } from "@metro";
import {
  Card,
  Text,
} from "@metro/common/components";
import { ComponentProps } from "react";

import { UnifiedPluginModel } from "./models";
import unifyBunnyPlugin from "./models/bunny";
import unifyVdPlugin from "./models/vendetta";

const { openAlert } = lazyDestructure(() =>
  findByProps("openAlert", "dismissAlert"),
);
const { AlertModal, AlertActions, AlertActionButton } = lazyDestructure(() =>
  findByProps("AlertModal", "AlertActions"),
);

type PluginRow = UnifiedPluginModel | (CxAddonRow & { alternate?: boolean });
type PluginPageProps = Partial<ComponentProps<typeof AddonPage<PluginRow>>> & { useItems: () => PluginRow[]; };
const isPluginRowEnabled = (item: PluginRow) => "source" in item ? item.active : item.isEnabled();
// Catalog rows survive status and category changes. Scan each source only once.
const commandKinds = new WeakMap<CxAddonRow, { source: string; only: boolean }>();
function commandOnly(item: CxAddonRow) {
  const cached = commandKinds.get(item);
  const { source } = item;
  if (cached && cached.source === source) return cached.only;
  const only = /^  on command /m.test(source) && !/^  on (?!command )/m.test(source);
  commandKinds.set(item, { source, only });
  return only;
}
const showDefaultRow = (item: PluginRow) => !("source" in item && (item.alternate || (!item.active && commandOnly(item))));
const getPluginRowKey = (item: PluginRow) => ("source" in item ? "cx:" : "native:") + item.id;
const searchPluginCommands = (items: readonly PluginRow[], query: string) =>
  searchCxCatalog(items.filter((item): item is CxAddonRow => "source" in item), query);
const pluginFilters = {
  ...Object.fromEntries(CX_CATALOG_CATEGORIES.filter(category => category !== "All" && category !== "Themes")
    .map(category => [category, (item: PluginRow) => "source" in item && item.categories?.includes(category) === true])),
  Commands: (item: PluginRow) => "source" in item && !!item.commands?.length,
  "Private commands": (item: PluginRow) => "source" in item && item.privateCommands === true,
};

const recommended = ["FakeProfile", "FakeOrbs", "FakeGift", "FakeMessages", "FakeFriends", "FakeRoles", "FakeBoosts", "CloudSync", "BotCord", "BioStudio", "ProfilePalette", "Clean URLs", "PlatformIndicators", "ReplyPingControl", "GIF Categories", "Read All", "BetterPlusReacts", "Color Contrast", "Translate", "MessageLogger", "BetterFolders", "QuickReply", "SearchReply"];
const normalizePluginName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const recommendedNames = new Map(recommended.map((name, i) => [normalizePluginName(name), recommended.length + 12 - i] as const));
const scores = new WeakMap<PluginRow, { name: string; description?: string; points: number }>();
const utilityWords = /accessibility|contrast|search|notification|privacy|filter|shortcut|translate|caption|clipboard/i;

function recommendationPoints(item: PluginRow) {
  let score = scores.get(item);
  if (!score || score.name !== item.name || score.description !== item.description) {
    const { name, description } = item;
    const points = (recommendedNames.get(normalizePluginName(name)) ?? 0)
      + (utilityWords.test(name + " " + (description ?? "")) ? 10 : 0) + (description ? 1 : 0);
    score = { name, description, points };
    scores.set(item, score);
  }
  return score.points - ("source" in item && (item.needsReview || item.restoreFailed) ? 100 : 0);
}

function PluginListCard({ item, result }: CardWrapper<PluginRow>) {
  const recommended = recommendationPoints(item) >= 10;
  return "source" in item
    ? <CxAddonCard kind="plugin" entry={item} recommended={recommended} />
    : <PluginCard item={item} result={result as Fuzzysort.KeysResult<UnifiedPluginModel>} recommended={recommended} />;
}

const CLOUD_SYNC_PLUGIN = "https://revenge.nexpid.xyz/cloud-sync/";

function BioStudio() {
  const [bio, setBio] = useState("");
  const [prefix, setPrefix] = useState("");
  const output = bio.split("\n").map(line => line.trim() ? prefix + line.trim() : "").join("\n").trim();
  const count = Array.from(output).length;
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16}}>
    <Stack spacing={12}>
      <TextInput multiline accessibilityLabel="Profile bio" placeholder="Write your bio here" value={bio} onChange={setBio} />
      {["", "✦ ", "› ", "♡ "].map(mark => <Button key={mark || "plain"} variant={mark === prefix ? "primary" : "secondary"} text={mark || "Plain text"} onPress={() => setPrefix(mark)} />)}
      <Card><Text variant="text-md/normal">{output || "Preview"}</Text></Card>
      <Text variant="text-sm/normal">{count} / 190</Text>
      <Button text="Copy bio" disabled={!count || count > 190} onPress={async () => { await clipboard.setString(output); showToast("Bio copied"); }} />
    </Stack>
  </ScrollView>;
}

function ProfilePalette() {
  const [a, setA] = useState("#263B73");
  const [b, setB] = useState("#9382FF");
  const valid = [a,b].every(c => /^#[a-f0-9]{6}$/i.test(c));
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16}}>
    <Stack spacing={12}>
      <TextInput accessibilityLabel="Primary color" value={a} onChange={setA} />
      <TextInput accessibilityLabel="Accent color" value={b} onChange={setB} />
      {valid ? <View style={{borderRadius:16, overflow:"hidden"}}>{Array.from({length:32},(_,i) => {
        const mix = [1,3,5].map(pos => Math.round((parseInt(a.slice(pos,pos+2),16)*(31-i)+parseInt(b.slice(pos,pos+2),16)*i)/31));
        return <View key={i} style={{height:5, backgroundColor:"rgb("+mix.join(",")+")"}} />;
      })}</View> : <Text variant="text-md/normal">Enter both colors as #RRGGBB.</Text>}
      <Button text="Swap colors" variant="secondary" onPress={() => { setA(b); setB(a); }} />
      <Button text="Copy colors" disabled={!valid} onPress={async () => { await clipboard.setString(a+" "+b); showToast("Colors copied"); }} />
    </Stack>
  </ScrollView>;
}

function FakeFriends() {
  const friendsApi = require("@core/ui/settings/pages/FakeProfile");
  useProxy(settings);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const friends = friendsApi.savedFakeFriends() as { id: string; user: { username: string; global_name?: string } }[];
  const add = async () => {
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await friendsApi.addFakeFriendById(draft);
      setDraft("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn't add this user.");
    } finally {
      setBusy(false);
    }
  };
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
    <Stack spacing={12}>
      <Text variant="heading-lg/bold">Fake Friends</Text>
      <Text variant="text-sm/normal">Add someone to your Friends list on this device. No request is sent.</Text>
      <TextInput accessibilityLabel="Discord user ID" placeholder="Paste a Discord user ID" maxLength={20}
        keyboardType="number-pad" value={draft} onChange={value => { setDraft(value); setError(""); }} />
      <Button text={busy ? "Looking up user…" : "Add fake friend"} disabled={!draft.trim() || busy} onPress={() => void add()} />
      {error ? <Text variant="text-sm/medium" color="text-danger">{error}</Text> : null}
      {friends.map(friend => <Card key={friend.id}>
        <Stack spacing={8}>
          <Text variant="text-md/bold">{friend.user.global_name || friend.user.username}</Text>
          <Button variant="secondary" text="Remove fake friend" onPress={() => friendsApi.removeFakeFriendById(friend.id)} />
        </Stack>
      </Card>)}
    </Stack>
  </ScrollView>;
}

const cloudCordTools = [
  { name: "FakeProfile", toggle: "profile", description: "Customize your profile and save looks.", icon: "UserIcon", tab: "profile" },
  { name: "FakeOrbs", toggle: "orbs", description: "Set an Orbs balance for this device.", icon: "SparklesIcon", tool: "orbs" },
  { name: "FakeGift", toggle: "gift", description: "Create a device-only gift preview.", icon: "GiftIcon", tool: "gift" },
  { name: "FakeNitro", toggle: "nitro", description: "Configure local Nitro appearance.", icon: "NitroIcon", tool: "nitro" },
  { name: "FakeBoosts", description: "Preview server boosts and boost messages.", icon: "GuildBoostIcon", tool: "boosts" },
  { name: "FakeServer", description: "Preview server badges, counts, and ownership.", icon: "GlobeIcon", tool: "server" },
  { name: "FakeRoles", description: "Configure local roles and role appearance.", icon: "ShieldIcon", tool: "roles" },
  { name: "BioStudio", description: "Format a profile bio and check its length before copying.", icon: "PencilIcon", load: () => BioStudio },
  { name: "ProfilePalette", description: "Preview a two-color profile gradient and copy the hex codes.", icon: "PaintPaletteIcon", load: () => ProfilePalette },
  { name: "FakeFriends", description: "Add a local fake friend by Discord user ID.", icon: "FriendsIcon", load: () => FakeFriends },
  { name: "FakeFriendRequests", description: "Manage device-only request previews.", icon: "UserPlusIcon", tool: "requests" },
  { name: "FakeMessages", description: "Configure local message previews.", icon: "ChatIcon", tool: "messages" },
  { name: "FakeConversations", description: "Manage local conversation previews.", icon: "DirectMessageIcon", tool: "conversations" },
  { name: "ServerClone", description: "Copy a server you have permission to clone.", icon: "CopyIcon", tool: "serverClone" },
  { name: "CloudSync", author: "nexpid", toggle: "sync", description: "Choose NimBack or CloudSync by nexpid.", icon: "SyncIcon", load: () => require("@core/ui/settings/pages/StoreCloud").default },
  { name: "BotCord", description: "Configure BotCord.", icon: "RobotIcon", load: () => require("@core/ui/settings/pages/BotCord").default },
  { name: "SettingsVisibility", description: "Manage which CloudCord tabs appear.", icon: "EyeIcon", gate: "developer", load: () => require("@core/ui/settings/pages/Customization").default },
  { name: "Recovery", description: "Open runtime recovery controls.", icon: "ResetIcon", gate: "developer", load: () => require("@core/ui/settings/pages/Recovery").default },
  { name: "Diagnostics", description: "Capture and inspect runtime diagnostics.", toggle: "diagnostics", icon: "WrenchIcon", gate: "diagnostics", load: () => require("@core/ui/settings/pages/Diagnostics").default },
  { name: "LeaveAllServers", description: "Review the bulk leave confirmation.", icon: "ExitIcon", gate: "developer", tool: "leaveServers" },
  { name: "ResetCloudCord", description: "Review the CloudCord reset confirmation.", icon: "TrashIcon", gate: "developer", tool: "reset" },
] as const;

type ToolView = { query: string; status: "All" | "Enabled" | "Disabled"; filter: string; hasResults: boolean };

const packageRepo = "https://raw.githubusercontent.com/cloudcord-mod/plugins/main/";

let catalogTime = 0;
let catalogFetch: Promise<void> | undefined;
function refreshCatalog() {
  return catalogFetch ??= updateRepository(packageRepo).then(() => {
    catalogTime = Date.now();
  }).finally(() => { catalogFetch = undefined; });
}

function PackageList() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  useObservable([pluginSettings]);
  const refresh = async () => {
    if (busy || settings.safeMode?.enabled) return;
    setBusy("refresh");
    try {
      await refreshCatalog();
      setMessage("Catalog updated");
    } catch { setMessage("Couldn’t refresh. Showing saved plugins."); }
    finally { setBusy(""); }
  };
  const entries = open ? [...registeredPlugins.values()].filter(m =>
    "parentRepository" in m && m.parentRepository === packageRepo && m.id.startsWith("cloudcord.") && !isCorePlugin(m.id)
  ) : [];
  return <Stack spacing={12}>
    <Button variant="secondary" text={open ? "Close catalog" : "Install CloudCord plugins"} onPress={() => {
      setOpen(!open);
      if (!open && Date.now() - catalogTime > 300000) void refresh();
    }} />
    {open && <Button variant="secondary" text={busy === "refresh" ? "Fetching plugins…" : "Refresh catalog"} disabled={!!busy || !!settings.safeMode?.enabled} onPress={refresh} />}
    {open && !!message && <Text variant="text-sm/medium">{message}</Text>}
    {entries.map(({id,display}) => {
      const installed = isPluginInstalled(id);
      return <Card key={id}><Stack spacing={8}>
        <Text variant="heading-md/semibold">{display.name}</Text>
        <Text color="text-muted">{display.description}</Text>
        <Button text={installed ? "Installed" : busy === id ? "Installing..." : "Install and enable"}
          disabled={installed || !!busy || !!settings.safeMode?.enabled}
          onPress={async () => {
            setBusy(id);
            try {
              const m = registeredPlugins.get(id);
              if (!m || !("parentRepository" in m) || m.parentRepository !== packageRepo) throw Error("Package unavailable");
              await installPlugin(id, true);
              showToast(display.name + " installed");
            } catch (error) { showToast(error instanceof Error ? error.message : "Installation failed"); }
            finally { setBusy(""); }
          }} />
      </Stack></Card>;
    })}
  </Stack>;
}

function CloudCordPlugins({ query, status, filter, hasResults }: ToolView) {
  const navigation = NavigationNative.useNavigation();
  const preferences = useProxy(settings);

  const visible = cloudCordTools.filter(entry => !("gate" in entry) || (entry.gate === "diagnostics" ? (preferences.cloudcordDiagnosticsEnabled === true || preferences.customProfileDeveloperMode === true) : preferences.customProfileDeveloperMode === true));
  const words = query.toLowerCase().split(/ +/).filter(Boolean);
  const cards = visible.map(entry => {
      if (isPluginInstalled("cloudcord." + entry.name.toLowerCase())) return null;
      if (filter || query.startsWith("/")) return null;
      const aliases = entry.name === "FakeProfile" ? "custom profile pfp avatar banner badges bio display name" : "";
      const haystack = [entry.name, entry.description, aliases, "author" in entry ? entry.author : "CloudCord"].join(" ").toLowerCase();
      if (!words.every(word => haystack.includes(word))) return null;
      const feature = "toggle" in entry ? entry.toggle : null;
      const runtime = feature && feature !== "diagnostics" && feature !== "sync" ? require("@core/ui/settings/pages/FakeProfile") : null;
      const enabled = feature === "diagnostics" ? preferences.cloudcordDiagnosticsCapture === true : feature === "sync" ? (preferences.cloudcordSyncEnabled ?? !!VdPluginManager.plugins[CLOUD_SYNC_PLUGIN]?.enabled) : feature ? runtime.isBuiltInEnabled(feature) : undefined;
      if (status !== "All" && enabled !== (status === "Enabled")) return null;
      return <BuiltInPluginCard key={entry.name} name={entry.name} icon={entry.icon}
        description={entry.description} author={"author" in entry ? entry.author : undefined} recommended={recommendedNames.has(normalizePluginName(entry.name))}
        value={enabled}
        onChange={feature ? async value => {
          try {
            if (feature === "diagnostics") {
              if (value) require("@core/ui/settings/pages/Diagnostics").initializeDiagnosticsCapture();
              settings.cloudcordDiagnosticsCapture = value;
            } else if (feature === "sync") {
              if (!value && VdPluginManager.plugins[CLOUD_SYNC_PLUGIN]?.enabled) await VdPluginManager.stopPlugin(CLOUD_SYNC_PLUGIN);
              settings.cloudcordSyncEnabled = value;
            } else runtime.setBuiltInEnabled(feature, value);
          }
          catch (error) { showToast(error instanceof Error ? error.message : String(error)); }
        } : undefined}
        onConfigure={() => {
          if (feature === "sync" && !enabled) settings.cloudcordSyncEnabled = true;
          navigation.push("PUPU_CUSTOM_PAGE", { title: entry.name === "FakeProfile" ? "Custom Profile" : entry.name === "CloudSync" ? "Sync" : entry.name, render: () => {
            if ("load" in entry) { const Page = entry.load(); return <Page />; }
            const { default: Profile, ProfilePluginExtras } = require("@core/ui/settings/pages/FakeProfile");
            return "tool" in entry ? <ProfilePluginExtras tool={entry.tool} /> : <Profile initialTab={entry.tab} />;
          } });
        }} />;
    }).filter(Boolean);
  if (!cards.length && !hasResults) return <Text variant="text-md/normal">No plugins found. Try another name or clear the filters.</Text>;
  return cards.length ? <View style={{ gap: 12, paddingTop: 6, paddingBottom: hasResults ? 12 : 0 }}>{cards}</View> : null;
}

function PluginSetup({ items, featured, ...view }: ToolView & { items: PluginRow[]; featured?: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  if (view.query.trim()) return <CloudCordPlugins {...view} />;
  const configurable = items.filter((item): item is UnifiedPluginModel => !("source" in item) && !isCorePlugin(item.id));
  return <Stack spacing={12}>
    <AddonActions kind="plugin" />
    <Stack style={{ paddingVertical: 8 }}>
      <Button text="Share or apply plugin setup" variant="tertiary" onPress={() => setExpanded(value => !value)} />
    </Stack>
    {expanded && <>
    <Button text="Copy enabled plugin setup" variant="secondary" onPress={async () => {
      try {
        await clipboard.setString(JSON.stringify({ version: 1, enabled: configurable.filter(item => item.isEnabled()).map(item => item.id) }));
        showToast("Plugin setup copied");
      } catch { showToast("Couldn’t copy plugin setup"); }
    }} />
    <TextInput accessibilityLabel="Plugin setup code" placeholder="Paste plugin setup code" value={code} onChange={setCode} />
    <Button text="Review setup" variant="secondary" disabled={!code.trim() || busy || !!settings.safeMode?.enabled} onPress={() => {
      let ids: Set<string>;
      try {
        if (code.length > 100000) throw new Error();
        const setup = JSON.parse(code);
        if (setup?.version !== 1 || !Array.isArray(setup.enabled) || !setup.enabled.every((id: unknown) => typeof id === "string")) throw new Error();
        ids = new Set(setup.enabled);
      } catch { showToast("Invalid plugin setup code"); return; }
      const matches = configurable.filter(item => ids.has(item.id));
      const pending = matches.filter(item => !item.isEnabled());
      const missing = ids.size - new Set(matches.map(item => item.id)).size;
      if (!pending.length) { showToast(missing ? "Install the missing plugins first" : "These plugins are already enabled"); return; }
      showConfirmationAlert({ title: "Enable plugins?", content: pending.map(item => item.name).join(", ")
        + (missing ? "\n\n" + missing + " plugins are missing on this device." : ""),
        confirmText: "Enable", cancelText: "Cancel", onConfirm: async () => {
          if (settings.safeMode?.enabled) return;
          setBusy(true);
          let enabled = 0;
          try {
            for (const item of pending) {
              try { await item.toggle(true); enabled++; } catch {}
            }
            showToast(enabled + " of " + pending.length + " plugins enabled");
          } finally { setBusy(false); }
        } });
    }} />
    </>}
    <PackageList />
    {featured}
    <CloudCordPlugins {...view} />
  </Stack>;
}

function PluginPage(props: PluginPageProps) {
  const items = props.useItems();
  const importFile = useAddonReview("plugin");

  return (
    <AddonPage<PluginRow>
      CardComponent={PluginListCard}
      isEnabled={isPluginRowEnabled}
      importFile={importFile}
      defaultSort="Recommended"
      featuredKey="native:cloudcord.fakeprofile"
      headerHandlesEmpty
      ListHeaderComponent={PluginSetup}
      listHeaderProps={{ items }}
      showPluginSummary
      showHero
      title={Strings.PLUGINS}
      filterOptions={pluginFilters}
      defaultFilter={showDefaultRow}
      searchCommands={searchPluginCommands}
      getItemKey={getPluginRowKey}
      searchKeywords={[
        "name",
        "description",
        (p) =>
          ("source" in p ? [p.keywords, ...(p.commands ?? []).map(command => "/" + command)].filter(Boolean).join(" ") : p.authors
            ?.map((a: Author | string) => (typeof a === "string" ? a : a.name))
            .join()) || "",
      ]}
      sortOptions={{
        Recommended: (a, b) => recommendationPoints(b) - recommendationPoints(a) || a.name.localeCompare(b.name),
        "Name (A-Z)": (a, b) => a.name.localeCompare(b.name),
        "Name (Z-A)": (a, b) => b.name.localeCompare(a.name),
      }}
      safeModeHint={{ message: Strings.SAFE_MODE_NOTICE_PLUGINS }}
      items={items}
      {...props}
    />
  );
}

export default function Plugins() {
  useProxy(settings);

  return (
    <PluginPage
      useItems={() => {
        useProxy(VdPluginManager.plugins);
        useObservable([pluginSettings]);

            const corePlugins: UnifiedPluginModel[] = [];
            const bnPlugins: UnifiedPluginModel[] = [];
            for (const plugin of registeredPlugins.values()) {
              if (!isPluginInstalled(plugin.id)) continue;
              const group = isCorePlugin(plugin.id) ? corePlugins : bnPlugins;
              group.push(unifyBunnyPlugin(plugin));
            }
            const vdPlugins = Object.values(VdPluginManager.plugins).map(unifyVdPlugin);
            const catalog = useCxAddonRows("plugin");
            const native = [...corePlugins, ...vdPlugins, ...bnPlugins];
            const nativeNames = new Set(native.map(plugin => plugin.name.toLowerCase()));
            const entries = catalog.map(plugin => !plugin.active && nativeNames.has(plugin.name.toLowerCase())
              ? { ...plugin, alternate: true } : plugin);
            return [...native, ...entries];
        }}
      installAction={{
        label: "Install a plugin",
        fetchFn: async (url: string) => {
          if (
            !url.startsWith(VD_PROXY_PREFIX) &&
            !url.startsWith(BUNNY_PROXY_PREFIX) &&
            !settings.developerSettings
          ) {
            openAlert(
              "bunny-plugin-unproxied-confirmation",
              <AlertModal
                title="Install from an external source?"
                content="This plugin runs code in CloudCord. Continue only if you trust its source."
                extraContent={
                  <Card>
                    <Text variant="text-md/bold">{url}</Text>
                  </Card>
                }
                actions={
                  <AlertActions>
                    <AlertActionButton
                      text="Continue"
                      variant="primary"
                      onPress={() => {
                        VdPluginManager.installPlugin(url)
                          .then(() =>
                            showToast(
                              Strings.TOASTS_INSTALLED_PLUGIN,
                              findAssetId("Check"),
                            ),
                          )
                          .catch((e) =>
                            openAlert(
                              "bunny-plugin-install-failed",
                              <AlertModal
                                title="Install Failed"
                                content={`Unable to install plugin from '${url}':`}
                                extraContent={
                                  <Card>
                                    <Text variant="text-md/normal">
                                      {e instanceof Error
                                        ? e.message
                                        : String(e)}
                                    </Text>
                                  </Card>
                                }
                                actions={
                                  <AlertActionButton
                                    text="Okay"
                                    variant="primary"
                                  />
                                }
                              />,
                            ),
                          );
                      }}
                    />
                    <AlertActionButton text="Cancel" variant="secondary" />
                  </AlertActions>
                }
              />,
            );
          } else {
            return await VdPluginManager.installPlugin(url);
          }
        },
      }}
    />
  );
}

export function cloudCordToolBindings(id: string) {
    switch (id) {
        case "cloudcord.biostudio": return { get Button() { return Button; }, get Card() { return Card; }, get ScrollView() { return ScrollView; }, get Stack() { return Stack; }, get Text() { return Text; }, get TextInput() { return TextInput; }, get clipboard() { return clipboard; }, get showToast() { return showToast; }, get useState() { return useState; }, modules: {} };
        case "cloudcord.profilepalette": return { get Button() { return Button; }, get ScrollView() { return ScrollView; }, get Stack() { return Stack; }, get Text() { return Text; }, get TextInput() { return TextInput; }, get View() { return View; }, get clipboard() { return clipboard; }, get showToast() { return showToast; }, get useState() { return useState; }, modules: {} };
        case "cloudcord.fakefriends": return { get Button() { return Button; }, get Card() { return Card; }, get ScrollView() { return ScrollView; }, get Stack() { return Stack; }, get Text() { return Text; }, get TextInput() { return TextInput; }, get useState() { return useState; }, get useProxy() { return useProxy; }, get settings() { return settings; }, modules: { "@core/ui/settings/pages/FakeProfile": require("@core/ui/settings/pages/FakeProfile") } };
    }
}
