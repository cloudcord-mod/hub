import { createFileBackend, createMMKVBackend, createStorage, wrapSync } from "@core/vendetta/storage";
import { getLoaderConfigPath } from "@lib/api/native/loader";

export interface Settings {
    debuggerUrl: string;
    devToolsUrl: string;
    autoDebugger: boolean;
    autoDevTools: boolean;
    developerSettings: boolean;
    enableDiscordDeveloperSettings: boolean;
    cloudcordDiagnosticsEnabled?: boolean;
    cloudcordDiagnosticsCapture?: boolean;
    cloudcordHiddenTabs?: string[];
    cloudcordTabOrder?: string[];
    customProfileDeveloperMode?: boolean;
    cloudcordModeChosen?: boolean;
    cloudcordFakeFriendsByAccount?: Record<string, { id: string; user: { username: string; global_name?: string }; since: string }[]>;
    cloudcordSectionHidden?: boolean;
    cxRememberedAppearance?: { name: string; revision: string; selected: string[]; numberValues?: Record<string, number>; }[];
    safeMode?: {
        enabled: boolean;
        currentThemeId?: string;
    };
    enableEvalCommand?: boolean;
}

export interface LoaderConfig {
    customLoadUrl: {
        enabled: boolean;
        url: string;
    };
    loadReactDevTools: boolean;
}

export const settings = wrapSync(createStorage<Settings>(createMMKVBackend("VENDETTA_SETTINGS")));

export const loaderConfig = wrapSync(createStorage<LoaderConfig>(
    createFileBackend(getLoaderConfigPath(), {
        customLoadUrl: {
            enabled: false,
            url: "http://localhost:4040/cloudcord.js"
        }
    })
));

export function patchRuntimeSource(patch: Partial<LoaderConfig["customLoadUrl"]>) {
    const current = loaderConfig.customLoadUrl;
    loaderConfig.customLoadUrl = { enabled: current?.enabled ?? false, url: current?.url ?? "", ...patch };
}
