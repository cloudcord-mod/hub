/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./VencordTab.css";

import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { plugins } from "@api/PluginManager";
import { useSettings } from "@api/Settings";
import { settings as cloudCordSettings } from "@plugins/_core/settings";
import { Button } from "@components/Button";
import { Divider } from "@components/Divider";
import { FormSwitch } from "@components/FormSwitch";
import { Heading } from "@components/Heading";
import { FolderIcon, GithubIcon, LogIcon, OpenExternalIcon, PaintbrushIcon, RestartIcon } from "@components/Icons";
import { Notice } from "@components/Notice";
import { Paragraph } from "@components/Paragraph";
import { openContributorModal, openPluginModal, SettingsTab, wrapTab } from "@components/settings";
import { SettingsHero } from "@components/settings/tabs/BaseTab";
import { QuickAction, QuickActionCard } from "@components/settings/QuickAction";
import { SpecialCard } from "@components/settings/SpecialCard";
import BadgeAPI from "@plugins/_api/badges";
import { gitHashShort, gitRemote } from "@shared/vencordUserAgent";
import { desktopActiveClientReport, desktopActiveReportingSupported } from "@utils/activeClientReportDesktop";
import { DONOR_ROLE_ID, GUILD_ID, IS_WINDOWS, VC_DONOR_ROLE_ID, VC_GUILD_ID } from "@utils/constants";
import { classNameFactory } from "@utils/css";
import { CLOUDCORD_FAVICON } from "@utils/cloudCordAssets";
import { Margins } from "@utils/margins";
import { isAnyPluginDev } from "@utils/misc";
import { relaunch } from "@utils/native";
import { Alerts, GuildMemberStore, Modal, openModal, React, useMemo, UserStore } from "@webpack/common";

import "../addons/styles.css";

import type { ComponentType } from "react";

import { DonateButtonComponent } from "./DonateButton";
import cloudcordHeader from "./cloudcord-header.webp";
import { UpdatePill } from "./OverviewHome";
import { MacOSVibrancySettings } from "./MacVibrancySettings";
import { NotificationSection } from "./NotificationSettings";
import { WindowsMaterialSettings } from "./WindowsMaterialSettings";

const DEFAULT_DONATE_IMAGE = "https://cdn.discordapp.com/emojis/1026533090627174460.png";
const SHIGGY_DONATE_IMAGE = "https://sincord.org/assets/favicon.png";

const VENNIE_DONATOR_IMAGE = "https://cdn.discordapp.com/emojis/1238120638020063377.png";
const COZY_CONTRIB_IMAGE = "https://cdn.discordapp.com/emojis/1026533070955872337.png";

const DONOR_BACKGROUND_IMAGE = "https://media.discordapp.net/stickers/1311070116305436712.png?size=2048";
const CONTRIB_BACKGROUND_IMAGE = "https://media.discordapp.net/stickers/1311070166481895484.png?size=2048";

const cl = classNameFactory("vc-vencord-tab-");

type KeysOfType<Object, Type> = {
    [K in keyof Object]: Object[K] extends Type ? K : never;
}[keyof Object];

function Switches() {
    const settings = useSettings(["useQuickCss", "enableReactDevtools", "mainWindowFrameless", "frameless", "winNativeTitleBar", "transparent", "winCtrlQ", "disableMinSize"]);

    const Switches = [
        {
            key: "useQuickCss",
            title: "Enable Custom CSS",
            description: "Load custom CSS from the QuickCSS editor. This allows you to customize Discord's appearance with your own styles.",
        },
        !IS_WEB && {
            key: "enableReactDevtools",
            title: "Enable React Developer Tools",
            description: "Enable the React Developer Tools extension for debugging Discord's React components. Useful for plugin development.",
            restartRequired: true,
        },
        (!IS_WEB && !IS_DISCORD_DESKTOP || !IS_WINDOWS) && {
            key: "mainWindowFrameless",
            title: "Disable the Main Window Frame",
            description: "Remove the native window frame for a cleaner look. You can still move the window by dragging the title bar area.",
            restartRequired: true,
        },
        !IS_WEB && (!IS_DISCORD_DESKTOP || !IS_WINDOWS
            ? {
                key: "frameless",
                title: "Disable All Window Frames",
                description: "Remove the native window frame for a cleaner look. You can still move the window by dragging the title bar area.",
                restartRequired: true,
            }
            : {
                key: "winNativeTitleBar",
                title: "Use Windows' native title bar instead of Discord's custom one",
                description: "Replace Discord's custom title bar with the standard Windows title bar. This may improve compatibility with some window management tools.",
                restartRequired: true,
            }
        ),
        !IS_WEB && {
            key: "transparent",
            title: "Enable Window Transparency",
            description: "Make the Discord window transparent. A theme that supports transparency is required or this will do nothing.",
            restartRequired: true,
            warning: IS_WINDOWS
                ? "This will stop the window from being resizable and prevents you from snapping the window to screen edges."
                : "This will stop the window from being resizable.",
        },
        IS_DISCORD_DESKTOP && {
            key: "disableMinSize",
            title: "Disable Minimum Window Size",
            description: "Allow the Discord window to be resized smaller than its default minimum size. Useful for tiling window managers or small screens.",
            restartRequired: true,
        },
        !IS_WEB && IS_WINDOWS && {
            key: "winCtrlQ",
            title: "Register Ctrl+Q as shortcut to close Discord",
            description: "Add Ctrl+Q as a keyboard shortcut to close Discord. This provides an alternative to Alt+F4 for quickly closing the application.",
            restartRequired: true,
        },
    ] satisfies Array<false | {
        key: KeysOfType<typeof settings, boolean>;
        title: string;
        description?: string;
        restartRequired?: boolean;
        warning?: string;
    }>;

    return Switches.map(setting => {
        if (!setting) {
            return null;
        }

        const { key, title, description, restartRequired, warning } = setting;

        return (
            <FormSwitch
                key={key}
                title={title}
                description={
                    warning ? (
                        <>
                            {description}
                            <Notice.Warning className={Margins.top8} style={{ width: "100%" }}>
                                {warning}
                            </Notice.Warning>
                        </>
                    ) : (
                        description
                    )
                }
                value={settings[key]}
                onChange={v => {
                    settings[key] = v;

                    if (restartRequired) {
                        Alerts.show({
                            title: "Restart Required",
                            body: "A restart is required to apply this change",
                            confirmText: "Restart now",
                            cancelText: "Later!",
                            onConfirm: relaunch
                        });
                    }
                }}
                hideBorder
            />
        );
    });
}

function CustomizeSettings() {
    const customization = cloudCordSettings.use([
        "diagnosticsMode",
        "showCloudCordSection",
        "showSectionHeading",
        "showBotCordTab",
        "showFakeProfileTab",
        "showCloudSyncTab",
        "showPluginsTab",
        "showThemesTab",
        "showBackupTab"
    ]);

    return (
        <SettingsTab>
            <Heading>Customization</Heading>
            <Paragraph className={Margins.bottom16}>
                Choose what appears in the CloudCord area of Discord's settings. The main CloudCord page always stays available so you can change these options again.
            </Paragraph>

            <FormSwitch
                title="Show the CloudCord section"
                description="Turn this off to move CloudCord into a compact Client Customization tab beside Discord's account settings."
                value={customization.showCloudCordSection}
                onChange={(value: boolean) => cloudCordSettings.store.showCloudCordSection = value}
                hideBorder
            />
            <FormSwitch
                title="Show CloudCord section heading"
                description="Hide the CloudCord Settings heading for a cleaner sidebar while keeping the pages available."
                value={customization.showSectionHeading}
                onChange={(value: boolean) => cloudCordSettings.store.showSectionHeading = value}
                hideBorder
            />
            <FormSwitch title="Show BotCord" value={customization.showBotCordTab} onChange={(value: boolean) => cloudCordSettings.store.showBotCordTab = value} hideBorder />
            <FormSwitch title="Show Profile" value={customization.showFakeProfileTab} onChange={(value: boolean) => cloudCordSettings.store.showFakeProfileTab = value} hideBorder />
            <FormSwitch title="Show CloudSync" value={customization.showCloudSyncTab} onChange={(value: boolean) => cloudCordSettings.store.showCloudSyncTab = value} hideBorder />
            <FormSwitch title="Show Plugins" value={customization.showPluginsTab} onChange={(value: boolean) => cloudCordSettings.store.showPluginsTab = value} hideBorder />
            <FormSwitch title="Show Themes" value={customization.showThemesTab} onChange={(value: boolean) => cloudCordSettings.store.showThemesTab = value} hideBorder />
            <FormSwitch title="Show Backup & Restore" value={customization.showBackupTab} onChange={(value: boolean) => cloudCordSettings.store.showBackupTab = value} hideBorder />

        </SettingsTab>
    );
}

function ActiveClientReportSetting() {
    const [value, setValue] = React.useState<boolean>();
    const [saving, setSaving] = React.useState(false);

    React.useEffect(() => {
        let disposed = false;
        if (desktopActiveReportingSupported()) {
            void desktopActiveClientReport.enabled().then(enabled => {
                if (!disposed) setValue(enabled);
            });
        }
        return () => { disposed = true; };
    }, []);

    if (!desktopActiveReportingSupported()) return null;

    return <FormSwitch
        title="Share anonymous daily CloudCord activity"
        description="Off by default. If enabled, CloudCord sends the UTC date and a new random daily token when you open or return to the app. This helps count active clients, not accounts. No account ID, device ID or cookies are sent. The connection exposes your network address to the server. This does not turn on Discord tracking or change NoTrack. You can switch it off at any time."
        value={value === true}
        disabled={value === undefined || saving}
        onChange={async enabled => {
            setSaving(true);
            setValue(await desktopActiveClientReport.setEnabled(enabled));
            setSaving(false);
        }}
    />;
}

function ClientSettings() {
    const customization = cloudCordSettings.use(["diagnosticsMode"]);

    return (
        <SettingsTab>
            <Heading>Client Settings</Heading>
            <Paragraph className={Margins.bottom16}>
                Configure how CloudCord behaves and integrates with Discord. These settings affect the Discord client's appearance and behavior.
            </Paragraph>
            <Notice.Info className={Margins.bottom20} style={{ width: "100%" }}>
                You can customize where this settings section appears in Discord's settings menu by configuring the{" "}
                <a
                    role="button"
                    onClick={() => openPluginModal(plugins.Settings)}
                    style={{ cursor: "pointer", color: "var(--text-link)" }}
                >
                    Settings Plugin
                </a>.
            </Notice.Info>

            <FormSwitch
                title="Diagnostics"
                description="Show CloudCord diagnostics and interception helpers in the settings sidebar."
                value={customization.diagnosticsMode}
                onChange={(value: boolean) => cloudCordSettings.store.diagnosticsMode = value}
                hideBorder
            />
            <Switches />
            <ActiveClientReportSetting />

            <MacOSVibrancySettings />
            <WindowsMaterialSettings />

            <NotificationSection />
        </SettingsTab >
    );
}

const OVERVIEW_TABS: [string, ComponentType][] = [
    ["Home", SimpleOverview],
    ["Settings", ClientSettings],
    ["Customize", CustomizeSettings],
];

let offeredLayout = false;

function openLayoutPicker() {
    openModal(props => {
        const choose = (mode: "simple" | "developer") => {
            cloudCordSettings.store.layoutMode = mode;
            props.onClose();
        };

        return <Modal {...props} title="Which mode do you want?" size="sm"
            actions={[
                { text: "Simple", variant: "primary", onClick: () => choose("simple") },
                { text: "Developer", variant: "secondary", onClick: () => choose("developer") },
            ]}>
            <Paragraph>Simple gives you four tabs. Find CloudCord tools alongside your other plugins.</Paragraph>
            <Paragraph className={Margins.top8}>Developer keeps the existing layout with Overview, Profile, Tools and Add-ons.</Paragraph>
            <Paragraph className={Margins.top8}>Reopen Settings to update the sidebar. You can switch modes anytime.</Paragraph>
        </Modal>;
    });
}

function SimpleOverview() {
    const { layoutMode } = cloudCordSettings.use(["layoutMode"]);
    const changeLayout = <Button variant="secondary" onClick={openLayoutPicker} aria-label="Change layout mode">
        {layoutMode === "simple" ? "Simple" : "Developer"}
    </Button>;
    return <SettingsTab>
        <SettingsHero title="CloudCord" artwork={cloudcordHeader}>
            <span className="cc-simple-build">Build {gitHashShort}</span>
        </SettingsHero>
        <div className="cc-simple-overview">
            <section aria-labelledby="cc-simple-basic">
                <h3 id="cc-simple-basic">Basic</h3>
                <div className="cc-simple-group">
                    <div className="cc-simple-row">
                        <div>
                            <strong>Layout mode</strong>
                            <p>Switch between Simple and Developer.</p>
                        </div>
                        {changeLayout}
                    </div>
                </div>
            </section>
            <section aria-labelledby="cc-simple-updates">
                <h3 id="cc-simple-updates">Updates</h3>
                <div className="cc-simple-group">
                    <div className="cc-simple-row cc-simple-update-row">
                        <div>
                            <strong>CloudCord updates</strong>
                            <p>Check for new versions and install them here.</p>
                        </div>
                        <UpdatePill />
                    </div>
                </div>
            </section>
            <section aria-labelledby="cc-simple-links">
                <h3 id="cc-simple-links">Links</h3>
                <div className="cc-simple-group">
                    <a className="cc-simple-row cc-simple-link" href="https://getcloudcord.com" target="_blank" rel="noreferrer">
                        <strong>CloudCord website</strong><OpenExternalIcon width={16} height={16} />
                    </a>
                    <a className="cc-simple-row cc-simple-link" href="https://discord.gg/EBEZJ84zBT" target="_blank" rel="noreferrer">
                        <strong>CloudCord community</strong><OpenExternalIcon width={16} height={16} />
                    </a>
                </div>
            </section>
        </div>
    </SettingsTab>;
}

function CloudCordSettings() {
    const { layoutMode } = cloudCordSettings.use(["layoutMode"]);
    const [current, setCurrent] = React.useState(OVERVIEW_TABS[0][0]);
    React.useEffect(() => {
        if (layoutMode !== "unset" || offeredLayout) return;
        offeredLayout = true;
        openLayoutPicker();
    }, [layoutMode]);

    if (layoutMode === "simple") return <SimpleOverview />;

    const Tab = OVERVIEW_TABS.find(t => t[0] === current)![1];
    return (
        <>
            <nav className="cc-addons-seg" role="tablist">
                {OVERVIEW_TABS.map(([name]) => (
                    <button
                        key={name}
                        role="tab"
                        aria-selected={name === current}
                        className={"cc-addons-seg-item" + (name === current ? " cc-addons-seg-active" : "")}
                        onClick={() => setCurrent(name)}
                    >
                        {name}
                    </button>
                ))}
            </nav>
            <div className="cc-addons-page" key={current}><Tab /></div>
        </>
    );
}

export default wrapTab(CloudCordSettings, "Overview");

export function isSincordDonor(userId: string): boolean {
    const donorBadges = BadgeAPI.getSincordDonorBadges(userId);
    return GuildMemberStore.getMember(GUILD_ID, userId)?.roles.includes(DONOR_ROLE_ID) || !!donorBadges;
}

export function isVencordDonor(userId: string): boolean {
    const donorBadges = BadgeAPI.getDonorBadges(userId);
    return GuildMemberStore.getMember(VC_GUILD_ID, userId)?.roles.includes(VC_DONOR_ROLE_ID) || !!donorBadges;
}
