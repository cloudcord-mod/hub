import { Strings } from "@core/i18n";
import AddonPage from "@core/ui/components/AddonPage";
import FontEditor from "@core/ui/settings/pages/Fonts/FontEditor";
import { useProxy } from "@core/vendetta/storage";
import { FontDefinition, fonts } from "@lib/addons/fonts";
import googleFonts from "@lib/addons/fonts/googleFonts.json";
import { isFontSupported } from "@lib/api/native/loader";
import { settings } from "@lib/api/settings";
import { NavigationNative } from "@metro/common";

import FontCard from "./FontCard";

const googleCatalog: FontDefinition[] = Object.entries(googleFonts).map(([name, url]) => ({
    spec: 1,
    name,
    main: Object.fromEntries(["Normal", "Medium", "Semibold", "Bold", "Extrabold"].map(weight => [`ggsans-${weight}`, url])),
}));

export default function Fonts() {
    useProxy(settings);
    useProxy(fonts);

    const installed = Object.values(fonts).filter(font => typeof font === "object" && font?.spec === 1);
    const navigation = NavigationNative.useNavigation();

    return (
        <AddonPage<FontDefinition>
            title={Strings.FONTS}
            heroColors={["#25213D", "#382F58"]}
            searchKeywords={["name", "description"]}
            sortOptions={{
                "Name (A-Z)": (a, b) => a.name.localeCompare(b.name),
                "Name (Z-A)": (a, b) => b.name.localeCompare(a.name)
            }}
            items={[...installed, ...googleCatalog.filter(font => !fonts[font.name])]}
            getItemKey={font => font.name}
            filterOptions={{ Installed: font => Boolean(fonts[font.name]) }}
            safeModeHint={{ message: Strings.SAFE_MODE_NOTICE_FONTS }}
            CardComponent={FontCard}
            installAction={isFontSupported() ? {
                label: "Install a font",
                onPress: () => {
                    navigation.push("BUNNY_CUSTOM_PAGE", {
                        title: "Import Font",
                        render: () => <FontEditor />
                    });
                }
            } : undefined}
        />
    );
}
