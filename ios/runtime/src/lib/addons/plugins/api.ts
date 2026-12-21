import { patcher } from "@lib/api";
import { registerCommand } from "@lib/api/commands";
import { createStorage } from "@lib/api/storage";
import { logger } from "@lib/utils/logger";
import { pluginIdentityMetro, pluginIdentityPatcher } from "@lib/api/profileIdentity";

import { registeredPlugins } from ".";
import { BunnyPluginObject } from "./types";

type DisposableFn = (...props: any[]) => () => unknown;
function shimDisposableFn<F extends DisposableFn>(unpatches: (() => void)[], f: F): F {
    const dummy = ((...props: Parameters<F>) => {
        const up = f(...props);
        unpatches.push(up);
        return up;
    }) as F;

    for (const key in f) if (typeof f[key] === "function") {
        // @ts-ignore
        dummy[key] = shimDisposableFn(unpatches, f[key] as DisposableFn);
    }

    return dummy;
}

export function createBunnyPluginApi(id: string) {
    const disposers = new Array<DisposableFn>;
    const identityPatcher = pluginIdentityPatcher(patcher);

    // proxying this would be a good idea
    const object = {
        ...window.bunny,
        metro: pluginIdentityMetro((window.bunny as any).metro),
        api: {
            ...window.bunny.api,
            patcher: {
                before: shimDisposableFn(disposers, identityPatcher.before),
                after: shimDisposableFn(disposers, identityPatcher.after),
                instead: shimDisposableFn(disposers, identityPatcher.instead)
            },
            commands: {
                ...window.bunny.api.commands,
                registerCommand: shimDisposableFn(disposers, registerCommand)
            },
            flux: {
                ...window.bunny.api.flux,
                intercept: shimDisposableFn(disposers, window.bunny.api.flux.intercept)
            }
        },
        // Added something in here? Make sure to also update BunnyPluginProperty in ./types
        plugin: {
            cloudCordTools: () => cloudCordTools(id),
            createStorage: <T extends object = any>() => createStorage<T>(`plugins/storage/${id}.json`),
            manifest: registeredPlugins.get(id),
            logger
        }
    } as unknown as BunnyPluginObject;

    return {
        object,
        disposers,
    };
}

function cloudCordTools(id: string) {
    const manifest = registeredPlugins.get(id);
    if (!manifest || !("parentRepository" in manifest) || manifest.parentRepository !== "https://raw.githubusercontent.com/cloudcord-mod/plugins/main/") return;
    switch (id) {
        case "cloudcord.fakeprofile": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakegift": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakenitro": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakeboosts": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakeserver": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakeroles": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.biostudio": return require("@core/ui/settings/pages/Plugins").cloudCordToolBindings(id);
        case "cloudcord.profilepalette": return require("@core/ui/settings/pages/Plugins").cloudCordToolBindings(id);
        case "cloudcord.fakefriends": return require("@core/ui/settings/pages/Plugins").cloudCordToolBindings(id);
        case "cloudcord.fakefriendrequests": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakemessages": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.fakeconversations": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.serverclone": return require("@core/ui/settings/pages/FakeProfile").cloudCordToolBindings(id);
        case "cloudcord.cloudsync": return require("@core/ui/settings/pages/StoreCloud").cloudCordToolBindings(id);
        case "cloudcord.botcord": return require("@core/ui/settings/pages/BotCord").cloudCordToolBindings(id);
    }
}
