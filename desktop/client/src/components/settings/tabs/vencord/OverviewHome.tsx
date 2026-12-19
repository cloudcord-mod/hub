/*
 * CloudCord
 * Copyright (c) 2026 xohus and CloudCord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Overview > Home: what CloudCord is doing right now, and one click to everything else.
 */

import "./OverviewHome.css";

import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { isPluginEnabled, plugins, startPlugin, stopPlugin } from "@api/PluginManager";
import { Settings } from "@api/Settings";
import { CloudIcon, FolderIcon, PluginsIcon, LogIcon, OpenExternalIcon, PaintbrushIcon, RestartIcon, RobotIcon, UserIcon } from "@components/Icons";
import { Switch } from "@components/Switch";
import { SettingsHero, SettingsTab } from "@components/settings/tabs/BaseTab";
import { gitHashShort } from "@shared/vencordUserAgent";
import { classNameFactory } from "@utils/css";
import type { IconProps } from "@utils/types";
import { relaunch } from "@utils/native";
import { checkForUpdates, isOutdated, update } from "@utils/updater";
import { SettingsRouter, useEffect, useState } from "@webpack/common";
import type { ComponentType } from "react";

import { setNextAddonsTab } from "../addons";
import { useAddonCounts } from "../addons/AddonPage";
import { tweakPlugins } from "../addons/TweaksPage";

const cl = classNameFactory("cc-home-");

// Discord ignores openUserSettings while settings is already open, so click the
// matching sidebar entry instead; Add-ons pages can also preselect a tab.
const SIDEBAR: Record<string, string> = {
    cloudcord_fake_profile: "Profile",
    cloudcord_cloud_sync: "Add-ons",
    cloudcord_tools: "Tools",
};

const TOOL_ROUTES = { cloudcord_botcord: "bot", cloudcord_tweaks: "tweaks", cloudcord_sync: "sync" } as const;

function open(key: string, addonsTab?: string) {
    if (addonsTab) setNextAddonsTab(addonsTab);
    const tool = TOOL_ROUTES[key as keyof typeof TOOL_ROUTES];
    if (tool) {
        require("../extras").setNextTool(tool);
        key = "cloudcord_tools";
    }
    const label = SIDEBAR[key];
    const leaf = [...document.querySelectorAll("nav *, [class*=sidebar] *")]
        .find(e => e.childElementCount === 0 && e.textContent?.trim() === label);
    const link = leaf?.closest<HTMLElement>("[role=link], [role=tab], button, a");
    if (link) link.click();
    else SettingsRouter.openUserSettings(key);
}

const TweakIcon = ({ width = 22, height = 22 }: IconProps) => (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);

const QUICK_TWEAKS: [string, string][] = [
    ["AmoledMode", "AMOLED black"],
    ["FocusMode", "Focus mode"],
    ["CenteredChat", "Centered chat"],
    ["HideNitroTab", "Hide Nitro"],
    ["HideShopTab", "Hide Shop"],
    ["NoAnimations", "No animations"],
];

const FEATURES: { title: string; text: string; key: string; tab?: string; Icon: ComponentType<IconProps>; }[] = [
    { title: "Plugins", text: "Search, sort, and manage your plugins.", key: "cloudcord_cloud_sync", tab: "Plugins", Icon: PluginsIcon },
    { title: "Fake Profile", text: "Custom avatar, banner, badges and effects, shared with CloudCord users.", key: "cloudcord_fake_profile", Icon: UserIcon },
    { title: "BotCord", text: "Use bot accounts like a normal Discord client, right inside CloudCord.", key: "cloudcord_botcord", Icon: RobotIcon },
    { title: "Theme store", text: "Browse 100+ themes with previews and install one in a click.", key: "cloudcord_cloud_sync", tab: "Themes", Icon: PaintbrushIcon },
    { title: "Tweaks", text: "Hide clutter and restyle Discord.", key: "cloudcord_tweaks", Icon: TweakIcon },
    { title: "CloudSync", text: "Back up your settings and keep them in sync across devices.", key: "cloudcord_sync", Icon: CloudIcon },
];

type UpdateState = "checking" | "current" | "available" | "updating" | "done" | "error";

export function UpdatePill() {
    const [state, setState] = useState<UpdateState>("checking");
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        checkForUpdates().then(
            () => setState(isOutdated ? "available" : "current"),
            () => setState("error")
        );
    }, [attempt]);

    const run = async () => {
        setState("updating");
        try { setState(await update() ? "done" : "error"); } catch { setState("error"); }
    };

    const label: Record<UpdateState, string> = {
        checking: "Checking for updates…",
        current: "Up to date",
        available: "Update available",
        updating: "Updating…",
        done: "Updated, restart to finish",
        error: "Couldn't check for updates",
    };

    return (
        <div className={cl("update", `update-${state}`)}>
            <span className={cl("update-dot")} />
            <span>{label[state]}</span>
            {state === "error" && <button className={cl("update-btn")} onClick={() => {
                setState("checking");
                setAttempt(value => value + 1);
            }}>Retry</button>}
            {state === "available" && <button className={cl("update-btn")} onClick={run}>Update now</button>}
            {state === "done" && <button className={cl("update-btn")} onClick={relaunch}>Restart</button>}
        </div>
    );
}

function setPlugin(name: string, on: boolean) {
    const plugin = plugins[name];
    if (!plugin) return;
    Settings.plugins[name].enabled = on;
    try { on ? startPlugin(plugin) : stopPlugin(plugin); } catch { }
}

export function OverviewHome() {
    const counts = useAddonCounts();
    const tweaks = tweakPlugins();
    const tweaksOn = tweaks.filter(p => isPluginEnabled(p.name)).length;
    const profileOn = isPluginEnabled("ProfileSpoofer");

    return (
        <SettingsTab>
            <SettingsHero title="CloudCord">
                <div className={cl("build-status")}>
                    <span className={cl("version")}>Build {gitHashShort}</span>
                    <UpdatePill />
                </div>
            </SettingsHero>

            <div className={cl("stats")}>
                <button className={cl("stat")} onClick={() => open("cloudcord_cloud_sync", "Plugins")}>
                    <b>{counts.activePlugins}</b><span>of {counts.plugins} plugins on</span>
                </button>
                <button className={cl("stat")} onClick={() => open("cloudcord_tweaks")}>
                    <b>{tweaksOn}</b><span>of {tweaks.length} tweaks on</span>
                </button>
                <button className={cl("stat")} onClick={() => open("cloudcord_cloud_sync", "Themes")}>
                    <b>{counts.activeThemes}</b><span>themes in use</span>
                </button>
                <button className={cl("stat")} onClick={() => open("cloudcord_fake_profile")}>
                    <b className={profileOn ? cl("on") : cl("off")}>{profileOn ? "On" : "Off"}</b><span>Fake Profile</span>
                </button>
            </div>

            <h3 className={cl("label")}>Quick tweaks</h3>
            <div className={cl("quick")}>
                {QUICK_TWEAKS.filter(([name]) => plugins[name]).map(([name, label]) => (
                    <label key={name} className={cl("chip", { "chip-on": isPluginEnabled(name) })}>
                        <span>{label}</span>
                        <Switch checked={isPluginEnabled(name)} onChange={v => setPlugin(name, v)} />
                    </label>
                ))}
            </div>

            <h3 className={cl("label")}>Features</h3>
            <div className={cl("features")}>
                {FEATURES.map(f => (
                    <button key={f.title} className={cl("feature")} onClick={() => open(f.key, f.tab)}>
                        <span className={cl("feature-icon")} aria-hidden="true"><f.Icon width={22} height={22} /></span>
                        <span className={cl("feature-title")}>{f.title}</span>
                        <span className={cl("feature-text")}>{f.text}</span>
                    </button>
                ))}
            </div>

            <h3 className={cl("label")}>Quick actions</h3>
            <div className={cl("actions")}>
                <button className={cl("action")} onClick={() => VencordNative.quickCss.openEditor()}><PaintbrushIcon width={18} height={18} />QuickCSS</button>
                <button className={cl("action")} onClick={openNotificationLogModal}><LogIcon width={18} height={18} />Notifications</button>
                {!IS_WEB && <button className={cl("action")} onClick={() => VencordNative.settings.openFolder()}><FolderIcon width={18} height={18} />Settings folder</button>}
                {!IS_WEB && <button className={cl("action")} onClick={() => VencordNative.themes.openFolder()}><PaintbrushIcon width={18} height={18} />Themes folder</button>}
                {!IS_WEB && <button className={cl("action")} onClick={relaunch}><RestartIcon width={18} height={18} />Relaunch</button>}
                <button className={cl("action")} onClick={() => VencordNative.native.openExternal("https://getcloudcord.com")}><OpenExternalIcon width={18} height={18} />Website</button>
            </div>
        </SettingsTab>
    );
}
