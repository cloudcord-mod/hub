import { AddonSwitch, CardWrapper, RecommendedTag } from "@core/ui/components/AddonCard";
import { UnifiedPluginModel } from "@core/ui/settings/pages/Plugins/models";
import { usePluginCardStyles } from "@core/ui/settings/pages/Plugins/usePluginCardStyles";
import { findAssetId } from "@lib/api/assets";
import { showToast } from "@lib/ui/toasts";
import { NavigationNative, tokens } from "@metro/common";
import {
  Card,
  IconButton,
  Stack,
  Text,
} from "@metro/common/components";
import { showSheet } from "@ui/sheets";
import chroma from "chroma-js";
import { createContext, useContext, useMemo, useState } from "react";
import { Image, View } from "react-native";
import { isCorePlugin } from "@lib/addons/plugins";

const CardContext = createContext<{
  plugin: UnifiedPluginModel;
  result: Fuzzysort.KeysResult<UnifiedPluginModel>;
}>(null!);
const useCardContext = () => useContext(CardContext);

function getHighlightColor(): import("react-native").ColorValue {
  return chroma(tokens.unsafe_rawColors.YELLOW_300).alpha(0.3).hex();
}

function Title() {
  const styles = usePluginCardStyles();
  const { plugin, result } = useCardContext();

  const highlightedNode = result?.[0]?.highlight((m, i) => (
    <Text key={i} style={{ backgroundColor: getHighlightColor() }}>
      {m}
    </Text>
  ));

  const icon = findAssetId(plugin.icon && !/cloud/i.test(plugin.icon) ? plugin.icon : "PuzzlePieceIcon") || findAssetId("AppsIcon");

  const textNode = (
    <Text numberOfLines={1} variant="heading-lg/semibold">
      {highlightedNode?.length ? highlightedNode : plugin.name}
    </Text>
  );

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {icon && <Image style={styles.smallIcon} source={icon} />}
      {textNode}
    </View>
  );
}

function Authors() {
  const { plugin, result } = useCardContext();
  const styles = usePluginCardStyles();

  if (!plugin.authors) return null;

  const highlightedNode = result?.[2]?.highlight((m, i) => (
    <Text key={i} style={{ backgroundColor: getHighlightColor() }}>
      {m}
    </Text>
  ));

  const badges = plugin.getBadges();
  const authorText =
    highlightedNode?.length
      ? highlightedNode
      : plugin.authors.map((a) => a.name).join(", ");

  return (
    <View
      style={{ flexDirection: "row", flexWrap: "wrap", flexShrink: 1, gap: 4 }}
    >
      <Text variant="text-sm/semibold" color="text-muted">
        by {authorText}
      </Text>
      {badges.length > 0 && (
        <View style={styles.badgesContainer}>
          {badges.map((b, i) => (
            <Image key={i} source={b.source} style={styles.badgeIcon} />
          ))}
        </View>
      )}
    </View>
  );
}

function Description() {
  const { plugin, result } = useCardContext();

  const highlightedNode = result?.[1]?.highlight((m, i) => (
    <Text key={i} style={{ backgroundColor: getHighlightColor() }}>
      {m}
    </Text>
  ));

  return (
    <Text variant="text-md/medium">
      {highlightedNode?.length ? highlightedNode : plugin.description}
    </Text>
  );
}

const Actions = () => {
  const { plugin } = useCardContext();
  const navigation = NavigationNative.useNavigation();

  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      <IconButton
        size="sm"
        variant="secondary"
        accessibilityLabel="Configure plugin"
        icon={findAssetId("WrenchIcon")}
        disabled={!plugin.getPluginSettingsComponent()}
        onPress={() =>
          navigation.push("PUPU_CUSTOM_PAGE", {
            title: plugin.name,
            render: plugin.getPluginSettingsComponent(),
          })
        }
      />
      <IconButton
        size="sm"
        variant="secondary"
        accessibilityLabel="Plugin information"
        icon={findAssetId("CircleInformationIcon-primary")}
        onPress={() =>
          void showSheet(
            "PluginInfoActionSheet",
            plugin.resolveSheetComponent(),
            { plugin, navigation },
          )
        }
      />
    </View>
  );
};

export default function PluginCard({
  result,
  item: plugin,
  recommended,
}: CardWrapper<UnifiedPluginModel> & { recommended?: boolean; }) {
  plugin.usePluginState();

  
const [toggling, setToggling] = useState(false);
const cardContextValue = useMemo(() => ({ plugin, result }), [plugin, result]);
    const core = isCorePlugin(plugin.id);

    return (
        <CardContext.Provider value={cardContextValue}>
            <Card>
                <Stack spacing={16}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <View style={{ flexShrink: 1 }}>
                            <Title />
                            {recommended && <RecommendedTag />}
                            <Authors />
                        </View>
                        <View>
                            <Stack spacing={12} direction="horizontal">
                                <View style={core ? { opacity: 0.5 } : undefined}>
                                    <AddonSwitch
                                        label={plugin.name}
                                        value={core ? true : plugin.isEnabled()}
                                        disabled={core || toggling}
                                        onChange={async (v: boolean) => {
                                            if (!core) {
                                                setToggling(true);
                                                try {
                                                    await plugin.toggle(v);
                                                } catch (error) {
                                                    showToast(error instanceof Error ? error.message : String(error), findAssetId("CircleXIcon-primary"));
                                                } finally {
                                                    setToggling(false);
                                                }
                                            }
                                        }}
                                    />
                                </View>
                            </Stack>
                        </View>
                    </View>
                    <Description />
                    <View style={{ alignItems: "flex-end" }}><Actions /></View>
                </Stack>
            </Card>
        </CardContext.Provider>
    );
}
