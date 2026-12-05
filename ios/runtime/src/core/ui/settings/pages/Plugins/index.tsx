import { Strings } from "@core/i18n";
import type { CardWrapper } from "@core/ui/components/AddonCard";
import AddonPage from "@core/ui/components/AddonPage";
import { type CxAddonRow, useCxAddonRows } from "@core/ui/settings/pages/CxExtensions";
import { AddonActions, CxAddonCard, useAddonReview } from "@core/ui/settings/pages/CxExtensions/AddonCard";
import PluginCard from "@core/ui/settings/pages/Plugins/components/PluginCard";
import { VdPluginManager } from "@core/vendetta/plugins";
import { useProxy } from "@core/vendetta/storage";
import { isCorePlugin, isPluginInstalled, pluginSettings, registeredPlugins, corePluginInstances } from "@lib/addons/plugins";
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
const showDefaultRow = (item: PluginRow) => !("source" in item && item.alternate);
const getPluginRowKey = (item: PluginRow) => ("source" in item ? "cx:" : "native:") + item.id;
const searchPluginCommands = (items: readonly PluginRow[], query: string) =>
  searchCxCatalog(items.filter((item): item is CxAddonRow => "source" in item), query);
const pluginFilters = {
  ...Object.fromEntries(CX_CATALOG_CATEGORIES.filter(category => category !== "All" && category !== "Themes")
    .map(category => [category, (item: PluginRow) => "source" in item && item.categories?.includes(category) === true])),
  "Private commands": (item: PluginRow) => "source" in item && item.privateCommands === true,
  "Needs review": (item: PluginRow) => "source" in item && item.needsReview === true,
};

const recommended = ["Fake Profile", "Clean URLs", "PlatformIndicators", "ReplyPingControl", "GIF Categories", "Read All"];
const normalizePluginName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const recommendedNames = recommended.map(normalizePluginName);
const utilityWords = /accessibility|contrast|search|notification|privacy|filter|shortcut|translate|caption|clipboard/i;

function recommendationPoints(item: PluginRow) {
  const rank = recommendedNames.indexOf(normalizePluginName(item.name));
  const compatibilityPenalty = "source" in item && (item.needsReview || item.restoreFailed) ? 100 : 0;
  return (rank === -1 ? 0 : 30 - rank)
    + (utilityWords.test(item.name + " " + (item.description ?? "")) ? 10 : 0)
    + (item.description ? 1 : 0) - compatibilityPenalty;
}

function PluginListCard({ item, result }: CardWrapper<PluginRow>) {
  const recommended = recommendationPoints(item) >= 10;
  return "source" in item
    ? <CxAddonCard kind="plugin" entry={item} recommended={recommended} />
    : <PluginCard item={item} result={result as Fuzzysort.KeysResult<UnifiedPluginModel>} recommended={recommended} />;
}

function PluginPage(props: PluginPageProps) {
  const items = props.useItems();
  const importFile = useAddonReview("plugin");

  return (
    <AddonPage<PluginRow>
      CardComponent={PluginListCard}
      isEnabled={isPluginRowEnabled}
      importFile={importFile}
      showPluginSummary
      heroColors={["#12253A", "#1C3B56"]}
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

            const corePlugins = [...registeredPlugins.values()].filter(p => isPluginInstalled(p.id) && isCorePlugin(p.id)).map(unifyBunnyPlugin);
            const vdPlugins = Object.values(VdPluginManager.plugins).map(unifyVdPlugin);
            const bnPlugins = [...registeredPlugins.values()].filter(p => isPluginInstalled(p.id) && !isCorePlugin(p.id)).map(unifyBunnyPlugin);
            const catalog = useCxAddonRows("plugin");
            const native = [...corePlugins, ...vdPlugins, ...bnPlugins];
            const nativeNames = new Set(native.map(plugin => plugin.name.toLowerCase()));
            const entries = catalog.map(plugin => !plugin.active && nativeNames.has(plugin.name.toLowerCase())
              ? { ...plugin, alternate: true } : plugin);
            return [...native, ...entries];
        }}
      ListHeaderComponent={() => <AddonActions kind="plugin" />}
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
