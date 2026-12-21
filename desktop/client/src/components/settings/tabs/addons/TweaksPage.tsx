/*
 * CloudCord
 * Copyright (c) 2026 xohus and CloudCord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * CloudCord tweaks grouped by category.
 * Tweaks are plain stylesheets, so they turn on and off without a restart.
 */

import { isPluginEnabled, plugins, startPlugin, stopPlugin } from "@api/PluginManager";
import { Settings, useSettings } from "@api/Settings";
import { SearchIcon } from "@components/Icons";
import { Switch } from "@components/Switch";
import { SettingsTab } from "@components/settings/tabs/BaseTab";
import { classNameFactory } from "@utils/css";
import { useState } from "@webpack/common";

import { PluginMeta } from "~plugins";

const cl = classNameFactory("cc-tweaks-");

const sections = new Map([
    ["Chat", "Chat"], ["Appearance", "Appearance"], ["Media", "Images and video"],
    ["Voice", "Voice"], ["Utility", "Utilities"], ["Accessibility", "Accessibility"]
]);

const labels: Record<string, [string, string]> = {
    CtrlEnterSave: ["Save with Ctrl + Enter", "Set your shortcut in Keybinds to save changes."],
    DmReadReceipt: ["DM read receipts", "Show a Seen label under messages in DMs."],
    NoDraftLengthLimit: ["Longer drafts", "Keep drafts longer than 4,500 characters."],
    ZeroWidthSanitizer: ["Remove invisible characters", "Strip zero-width characters from messages."],
    CustomReactionButtons: ["Quick reactions", "Choose emoji for the message menu."],
    BetterJumboEmojis: ["Larger emoji", "Enlarge messages containing only emoji."]
};

function displayName(id: string) {
    return labels[id]?.[0] ?? id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\bDm\b/g, "DM");
}

export const tweakPlugins = () =>
    Object.values(plugins).filter(p => PluginMeta[p.name]?.folderName.startsWith("src/cloudcordplugins/") && !p.required && !p.hidden);

function setTweak(name: string, on: boolean) {
    const plugin = plugins[name];
    Settings.plugins[name].enabled = on;
    try { on ? startPlugin(plugin) : stopPlugin(plugin); } catch { }
}

export function TweaksPage() {
    useSettings(["plugins.*"]);
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const available = tweakPlugins();
    const groups = new Map<string, typeof available>();
    let matches = 0;
    for (const plugin of available) {
        if (q && ![plugin.name, displayName(plugin.name), plugin.description, labels[plugin.name]?.[1], ...(plugin.tags ?? [])]
            .some(text => text?.toLowerCase().includes(q))) continue;
        const tag = plugin.tags?.[0] || "Other";
        if (!groups.has(tag)) groups.set(tag, []);
        groups.get(tag)!.push(plugin);
        matches++;
    }
    const order = [...new Set([...sections.keys(), ...groups.keys()])];
    const onCount = available.filter(p => isPluginEnabled(p.name)).length;

    return (
        <SettingsTab>
            <div className="cc-store-header">
                <div><h2 className="cc-store-title">Tweaks</h2>
                    <span className="cc-tweaks-summary">{onCount} of {available.length} enabled</span>
                </div>
                <label className="cc-store-search">
                    <SearchIcon width={16} height={16} />
                    <input value={query} onChange={e => setQuery(e.currentTarget.value)} aria-label="Search tweaks" placeholder="Search tweaks" />
                </label>
            </div>
            {order.map(tag => {
                const title = sections.get(tag) ?? tag;
                const items = groups.get(tag) ?? [];
                if (!items.length) return null;
                return (
                    <section key={tag} className={cl("group")}>
                        <h3 className={cl("group-title")}>{title}</h3>
                        <div className={cl("grid")}>
                            {items.map(p => {
                                const on = isPluginEnabled(p.name);
                                return (
                                    <label key={p.name} className={cl("item", { "item-on": on })}>
                                        <span className={cl("text")}>
                                            <span className={cl("name")}>{displayName(p.name)}</span>
                                            <span className={cl("desc")}>{labels[p.name]?.[1] ?? p.description}</span>
                                        </span>
                                        <Switch checked={on} onChange={v => setTweak(p.name, v)} />
                                    </label>
                                );
                            })}
                        </div>
                    </section>
                );
            })}
            {matches === 0 && <div className="cc-store-empty">{query ? `No tweaks match “${query}”.` : "No tweaks in this filter."}</div>}
        </SettingsTab>
    );
}
