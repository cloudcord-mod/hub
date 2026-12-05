import nim from "@assets/icons/cloudcord-nim.png";
import { Image, ScrollView, View } from "react-native";
import { NavigationNative, React } from "@metro/common";
import { Stack, Text, TableRow, TableRowGroup } from "@metro/common/components";
import { isFontSupported, isThemeSupported } from "@lib/api/native/loader";
import { findAssetId } from "@lib/api/assets";
import { wrapOnPress } from "@lib/ui/settings/patches/shared";

function icon(...names: string[]) {
    for (const name of names) {
        try { const id = findAssetId(name); if (id) return <TableRow.Icon source={id} />; } catch {}
    }
    return undefined;
}

export default function Addons() {
    const navigation = NavigationNative.useNavigation();
    const open = React.useMemo(() => {
        const actions = new Map<string, () => Promise<void>>();
        return (title: string, load: () => any) => {
            if (!actions.has(title)) actions.set(title, wrapOnPress(undefined, navigation, async () => load(), title, undefined, "push"));
            return actions.get(title)!();
        };
    }, [navigation]);
    const hasThemes = isThemeSupported();
    return <ScrollView contentContainerStyle={{ paddingBottom: 38 }}>
        <Stack style={{ paddingVertical: 24, paddingHorizontal: 12 }} spacing={24}>
            <View style={{ backgroundColor: "#12253A", borderRadius: 22, padding: 16, minHeight: 110,
                flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <Text variant="heading-xl/bold" style={{ color: "#DCEFFF", flexShrink: 1 }}>CloudCord Add-ons</Text>
                <Image accessibilityLabel="Nim, the CloudCord fox" source={{ uri: nim }}
                    style={{ width: 108, height: 78 }} resizeMode="contain" />
            </View>
            <TableRowGroup>
                <TableRow arrow label="Plugins" subLabel="Manage and configure your plugins" icon={icon("PuzzlePieceIcon", "AppsIcon", "SettingsIcon")} onPress={() => open("Plugins", () => require("@core/ui/settings/pages/Plugins"))} />
                {hasThemes && <TableRow arrow label="Themes" subLabel="Manage your Discord themes" icon={icon("PaintPaletteIcon", "ThemeIcon", "SettingsIcon")} onPress={() => open("Themes", () => require("@core/ui/settings/pages/Themes"))} />}
                <TableRow arrow label="Fonts" subLabel={isFontSupported() ? "Browse and apply fonts" : "Browse fonts · applying requires a compatible loader"} icon={icon("LettersIcon", "TextIcon")} onPress={() => open("Fonts", () => require("@core/ui/settings/pages/Fonts"))} />
            </TableRowGroup>
        </Stack>
    </ScrollView>;
}
