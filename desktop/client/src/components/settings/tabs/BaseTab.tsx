/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2023 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import ErrorBoundary from "@components/ErrorBoundary";
import { handleComponentFailed } from "@components/handleComponentFailed";
import { onlyOnce } from "@utils/onlyOnce";
import { openModal } from "@webpack/common";
import { pixelWords } from "./pixelWords";
import { SettingsModal } from "../SettingsModal";
import type { ComponentType, PropsWithChildren } from "react";

export function PixelLabel({ text, scale = 0.45 }: { text: string; scale?: number; }) {
    const pieces = /^\d+$/.test(text) ? [...text] : text.split(" ");
    return <span className="cc-settings-pixel-label" aria-label={text}>
        {pieces.map((piece, index) => {
            const glyph = pixelWords[piece];
            return glyph ? <img key={index} alt="" src={`data:image/png;base64,${glyph[2]}`}
                width={Math.round(glyph[0] * scale)} height={Math.round(glyph[1] * scale)} />
                : <span key={index}>{piece}</span>;
        })}
    </span>;
}

export function SettingsHero({ title, artwork, children }: PropsWithChildren<{ title: string; artwork?: string; }>) {
    return <header className={title === "NimBack" ? "cc-settings-hero cc-nimback-hero" : "cc-settings-hero"}>
        <div className="cc-settings-hero-content"><h2 aria-label={title}><PixelLabel text={title} scale={0.8} /></h2>{children}</div>
        {title === "NimBack" ? <svg aria-hidden="true" className="cc-nimback-mark" viewBox="0 0 48 48">
            <rect x="2" y="2" width="44" height="44" rx="9" fill="#40266d" />
            <path d="M10 29h4v-6h5v-5h10v5h5v6h4v7H10z" fill="#c8a8ff" />
            <path d="M22 33v-8h-4l6-6 6 6h-4v8z" fill="#40266d" />
            <path d="M35 10v8m-4-4h8" stroke="#eddcff" strokeWidth="2" />
        </svg> : artwork ? <img className="cc-settings-hero-artwork" src={artwork} alt="" />
            : <span className="cc-settings-nim" aria-hidden="true" />}
    </header>;
}

export function SettingsTab({ children, title }: PropsWithChildren<{ title?: string; }>) {
    return (
        <section className="vc-settings-tab">{title && <SettingsHero title={title} />}{children}</section>
    );
}

export const handleSettingsTabError = onlyOnce(handleComponentFailed);

export function wrapTab(component: ComponentType<any>, tab: string) {
    const wrapped = ErrorBoundary.wrap(component, {
        displayName: `${tab}SettingsTab`,
        message: `Failed to render the ${tab} tab. If this issue persists, try using the installer to reinstall!`,
        onError: handleSettingsTabError,
    });

    if (!["Profile", "Overview", "Plugins", "Themes", "Fonts", "Tools", "Add-ons"].includes(tab)) return wrapped;
    const Page = wrapped;
    function CloudCordPage(props: any) {
        return <div className="cc-sky-page"><Page {...props} /></div>;
    }
    CloudCordPage.displayName = tab;
    return CloudCordPage;
}

export function openSettingsTabModal(Tab: ComponentType<any>) {
    Tab = wrapTab(Tab, Tab.displayName || "SettingsTab");

    try {
        openModal(props => (
            <SettingsModal
                {...props}
                size="lg"
                title={Tab.displayName?.replace("SettingsTab", "") || "Settings"}
            >
                <Tab />
            </SettingsModal>
        ));
    } catch {
        handleSettingsTabError();
    }
}
