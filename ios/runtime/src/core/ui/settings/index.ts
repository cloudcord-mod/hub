import cloudcordTabIcon from "@assets/icons/cloudcord-tab.png";
import PupuIcon from "@assets/icons/cloudcord.png";
import { useProxy } from "@core/vendetta/storage";
import { findAssetId } from "@lib/api/assets";
import { settings } from "@lib/api/settings";
import { registerSection } from "@ui/settings";
import type { RowConfig } from "@ui/settings";
import { version } from "bunny-build-info";

export { PupuIcon };

function safeAsset(...names: string[]) {
    for (const name of names) {
        try {
            const asset = findAssetId(name);
            if (asset) return asset;
        } catch {}
    }
    return PupuIcon;
}

export default function initSettings() {
    // Install the opt-in capture hooks at startup so actions performed before
    // opening the Diagnostics page can be included in the copied snapshot.
    // Discord 344 may still be restoring its account and navigation requests
    // when CloudCord registers settings. Diagnostics can be enabled explicitly
    // after startup; never wrap global fetch/JSX during bridgeless restoration.
    if (settings.cloudcordDiagnosticsEnabled === true)
        void import("@core/ui/settings/pages/Diagnostics").then(module => module.initializeDiagnosticsCapture()).catch(() => {});
    const coreItem: RowConfig = {
                key: "CLOUDCORD",
                title: () => "CloudCord",
                icon: { uri: cloudcordTabIcon },
                render: () => import("@core/ui/settings/pages/General"),
                useTrailing: () => `(${version})`
            };

    const hiddenControlsItem: RowConfig = {
        key: "CLOUDCORD_HIDDEN_CONTROLS",
        title: () => "Developer options",
        icon: safeAsset("WrenchIcon", "SettingsIcon"),
        render: () => import("@core/ui/settings/pages/Customization"),
        usePredicate: () => useProxy(settings).cloudcordSectionHidden ?? false,
        useTrailing: () => "·",
        nativeSection: "developer"
    };

    const baseItems: RowConfig[] = [
            coreItem,
            {
                key: "FAKE_PROFILE",
                title: () => "Profile",
                icon: safeAsset("UserIcon", "SettingsIcon"),
                usePredicate: () => useProxy(settings).customProfileDeveloperMode === true,
                render: () => import("@core/ui/settings/pages/FakeProfile"),
            },
            {
                key: "CLOUDCORD_ADDONS",
                title: () => "Add-ons",
                icon: safeAsset("AppsIcon"),
                usePredicate: () => useProxy(settings).customProfileDeveloperMode === true,
                render: () => import("@core/ui/settings/pages/Addons"),
            },
            {
                key: "BUNNY_PLUGINS",
                title: () => "Plugins",
                icon: safeAsset("AppsIcon"),
                usePredicate: () => useProxy(settings).customProfileDeveloperMode !== true,
                render: () => import("@core/ui/settings/pages/Plugins")
            },
            { key: "CLOUDCORD_THEMES", title: () => "Themes", icon: safeAsset("PaintPaletteIcon"), usePredicate: () => useProxy(settings).customProfileDeveloperMode !== true, render: () => import("@core/ui/settings/pages/Themes") },
            { key: "CLOUDCORD_FONTS", title: () => "Fonts", icon: safeAsset("LettersIcon"), usePredicate: () => useProxy(settings).customProfileDeveloperMode !== true, render: () => import("@core/ui/settings/pages/Fonts") },
            {
                key: "CLOUDCORD_TOOLS",
                usePredicate: () => useProxy(settings).customProfileDeveloperMode === true,
                title: () => "Tools",
                icon: safeAsset("WrenchIcon", "SettingsIcon"),
                render: () => import("@core/ui/settings/pages/Tools"),
            }
        ];

    const defaultOrder = ["CLOUDCORD", "FAKE_PROFILE", "CLOUDCORD_TOOLS", "CLOUDCORD_ADDONS", "BUNNY_PLUGINS", "CLOUDCORD_THEMES", "CLOUDCORD_FONTS"];
    const configurableKeys = new Set(defaultOrder.filter(key => key !== "CLOUDCORD"));
    const savedOrder = settings.cloudcordTabOrder;
    const configuredOrder = Array.isArray(savedOrder) ? savedOrder : [];
    const orderIndex = new Map(configuredOrder.map((key, index) => [key, index]));
    const items = [...baseItems, hiddenControlsItem]
        .filter(row => !["CLOUDCORD_PLUGIN_BROWSER", "CLOUDCORD_RECOVERY"].includes(row.key))
        .map(row => {
            if (row.nativeSection) return row;
            const originalPredicate = row.usePredicate;
            return {
                ...row,
                usePredicate: () => {
                    const state = useProxy(settings);
                    // Predicates may use hooks themselves. Visibility changes
                    // must not alter their call order on an existing row.
                    const originalVisible = originalPredicate?.() ?? true;
                    if (state.cloudcordSectionHidden && row.key !== coreItem.key) return false;
                    if (configurableKeys.has(row.key) && Array.isArray(state.cloudcordHiddenTabs) && state.cloudcordHiddenTabs.includes(row.key)) return false;
                    return originalVisible;
                },
            };
        })
        .sort((a, b) => {
            const rank = (key: string) => key === "CLOUDCORD" ? -1 : key === "BUNNY_DEVELOPER" ? Number.MAX_SAFE_INTEGER : (orderIndex.get(key) ?? (defaultOrder.includes(key) ? defaultOrder.indexOf(key) : defaultOrder.length));
            return rank(a.key) - rank(b.key);
        });

    registerSection({ name: "CloudCord", items });
    (globalThis as any).__CLOUDCORD_SETTINGS_CORE_REGISTERED__ = true;

    registerSection({
        name: "Bunny",
        items: []
    });

    registerSection({
        name: "Revenge",
        items: []
    });

    registerSection({
        name: "Vendetta",
        items: []
    });
}
