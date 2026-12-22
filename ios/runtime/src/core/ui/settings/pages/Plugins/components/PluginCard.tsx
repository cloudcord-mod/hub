import { skyPanel } from "@core/ui/components/CloudSky";
import { showConfirmationAlert } from "@core/vendetta/alerts";
import { AddonSwitch, CardWrapper, RecommendedTag } from "@core/ui/components/AddonCard";
import { UnifiedPluginModel } from "@core/ui/settings/pages/Plugins/models";
import { usePluginCardStyles } from "@core/ui/settings/pages/Plugins/usePluginCardStyles";
import { findAssetId } from "@lib/api/assets";
import { showToast } from "@lib/ui/toasts";
import { NavigationNative, tokens } from "@metro/common";
import {
  IconButton,
  Stack,
  Text,
} from "@metro/common/components";
import { showSheet } from "@ui/sheets";
import chroma from "chroma-js";
import { type ReactNode, createContext, useContext, useMemo, useState } from "react";
import { Image, View } from "react-native";
import { canRestoreEditor, restoreEditor, isCorePlugin } from "@lib/addons/plugins";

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

  const icon = plugin.id === "cloudcord.fakeprofile" ? findAssetId("UserIcon") : findAssetId(plugin.icon && !/cloud/i.test(plugin.icon) ? plugin.icon : "PuzzlePieceIcon") || findAssetId("AppsIcon");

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

  const badges = plugin.id === "cloudcord.fakeprofile" ? [] : plugin.getBadges();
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
    <Text variant="text-sm/medium" color="text-muted">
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
        disabled={!plugin.getPluginSettingsComponent() && !canRestoreEditor(plugin.id)}
        onPress={async () => {
          try {
            if (!plugin.getPluginSettingsComponent()) await restoreEditor(plugin.id);
            const render = plugin.getPluginSettingsComponent();
            if (!render) return showToast("Enable the plugin to open settings.");
            if (navigation.isFocused?.() !== false) navigation.push("PUPU_CUSTOM_PAGE", { title: plugin.name, render });
          } catch (error) {
            showToast(error instanceof Error ? error.message : "Could not load plugin settings.");
          }
        }}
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

export function PluginCardFrame({ heading, toggle, description, actions }: {
    heading: ReactNode;
    toggle?: ReactNode;
    description: ReactNode;
    actions: ReactNode;
}) {
    return <View style={skyPanel()}>
        <Stack spacing={12}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <View style={{ flex: 1, minWidth: 0 }}>{heading}</View>
                <View style={{ flexDirection: "row", flexShrink: 0, alignItems: "center", gap: 8 }}>
                    {actions}
                    {toggle}
                </View>
            </View>
            {description}
        </Stack>
    </View>;
}

export function BuiltInPluginCard({ name, icon, description, author = "CloudCord", recommended, value, onChange, onConfigure }: {
    name: string;
    icon: string;
    description: string;
    author?: string;
    recommended?: boolean;
    value?: boolean;
    onChange?: (value: boolean) => void;
    onConfigure: () => void;
}) {
    const styles = usePluginCardStyles();
    const image = findAssetId(icon) || findAssetId("PuzzlePieceIcon") || findAssetId("AppsIcon");
    return <PluginCardFrame
        heading={<>
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                {image ? <Image source={image} style={styles.smallIcon} /> : null}
                <Text variant="heading-lg/semibold">{name}</Text>
                {recommended ? <RecommendedTag /> : null}
            </View>
            <Text variant="text-sm/semibold" color="text-muted">by {author}</Text>
        </>}
        toggle={onChange ? <AddonSwitch label={name} value={value === true} onChange={onChange} /> : undefined}
        description={<Text variant="text-md/medium">{description}</Text>}
        actions={<View style={{ flexDirection: "row", gap: 6 }}>
            <IconButton size="sm" variant="secondary" accessibilityLabel={name + " information"}
                icon={findAssetId("CircleInformationIcon-primary") || findAssetId("InfoIcon")}
                onPress={() => showConfirmationAlert({ title: name, content: description + "\n\nBy " + author, confirmText: "Configure", cancelText: "Close", onConfirm: onConfigure })} />
            <IconButton size="sm" variant="secondary" accessibilityLabel={"Configure " + name}
                icon={findAssetId("WrenchIcon")} onPress={onConfigure} />

        </View>}
    />;
}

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
            <PluginCardFrame
                heading={<>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                        <Title />
                        {recommended ? <RecommendedTag /> : null}
                    </View>
                    <Authors />
                </>}
                toggle={<AddonSwitch label={plugin.name} value={core || plugin.isEnabled()} disabled={core || toggling}
                    onChange={async value => {
                        if (core) return;
                        setToggling(true);
                        try { await plugin.toggle(value); }
                        catch (error) { showToast(error instanceof Error ? error.message : String(error), findAssetId("CircleXIcon-primary")); }
                        finally { setToggling(false); }
                    }} />}
                description={<Description />}
                actions={<Actions />}
            />
        </CardContext.Provider>
    );
}
