/*
 * CloudCord, a Discord client mod
 * Fake Profile originally created by xohus for CloudCord on iOS and Android,
 * then adapted and expanded for CloudCord Desktop.
 * Copyright (c) 2026 xohus and CloudCord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { plugins } from "@api/PluginManager";
import { Button } from "@components/Button";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";

function FakeProfileTabComponent() {
    return <SettingsTab title="Profile">
        <Button style={{ width: "100%", minHeight: 40 }}
            onClick={() => (plugins.ProfileSpoofer?.toolboxActions as Record<string, () => void> | undefined)?.["Open Profile Spoofer"]?.()}>
            Open Profile Studio
        </Button>
    </SettingsTab>;
}

export default wrapTab(FakeProfileTabComponent, "Profile");
