<div align="center">

<img src="docs/cloudcord-header.svg" width="100%" alt="CloudCord wordmark over a blue sky">

# CloudCord

**Customize Discord with plugins, themes, fonts, and profiles.**

[**Download**](https://getcloudcord.com/download) · [**Plugins**](https://getcloudcord.com/plugins) · [**Themes**](https://getcloudcord.com/themes) · [**Changelog**](https://getcloudcord.com/changelog) · [**Support**](https://discord.gg/cloudcord)

</div>

CloudCord is an independent Discord mod for Windows, macOS, Linux, Android, iOS, iPadOS, and browsers.

| Downloads | Plugin library | Theme gallery |
| --- | --- | --- |
| [14,000+ downloads](https://getcloudcord.com/) | [2,300+ platform listings](https://getcloudcord.com/plugins) | [270+ theme listings](https://getcloudcord.com/themes) |

The CloudCord website reports downloads. Plugin listings can overlap across desktop, mobile, and browser. [Catalog figures and features](https://getcloudcord.com/features/)

## Install CloudCord

| Platform | Download | Setup |
| --- | --- | --- |
| **Windows** | [Installer](https://getcloudcord.com/download/windows) | Pick Discord Stable, PTB, or Canary. The installer also handles repair, uninstall, and pinned builds. |
| **macOS** | [Apple silicon](https://getcloudcord.com/download/mac/arm64) · [Intel](https://getcloudcord.com/download/mac/x64) | Check **About This Mac** and open the matching preview DMG. |
| **Linux** | [Setup guide](https://getcloudcord.com/linux/) · [Release files](https://github.com/cloudcord-mod/linux/releases/latest) | Choose x86_64 or ARM64 for supported Discord packages and Flatpak. |
| **Android** | [CloudCord Manager APK](https://getcloudcord.com/download/android) | Open Manager and follow the prompts to patch and install Discord. |
| **iOS / iPadOS** | [Standalone IPA](https://getcloudcord.com/download/ios/standalone) · [Replacement IPA](https://getcloudcord.com/download/ios) | Sign and sideload the build you want. Standalone runs alongside regular Discord. Replacement takes its place. |
| **Browser** | [Chrome / Brave](https://getcloudcord.com/download/browser/chrome) · [Firefox](https://getcloudcord.com/download/browser/firefox) · [Userscript](https://getcloudcord.com/download/browser/userscript) | Follow the setup instructions for your browser. |

Open **Discord Settings → CloudCord** after installing. **Simple mode** keeps CloudCord, Plugins, Themes, and Fonts within reach. **Developer mode** exposes advanced profile controls, tools, and add-ons on supported builds.

## Features

<div align="center">

<img src="assets/readme/mobile/archived-decorations.png" width="48%" alt="FakeProfile archived avatar decorations picker on Android">
<img src="assets/readme/desktop/settings-overview.png" width="48%" alt="CloudCord desktop overview showing the layout mode control">

</div>

| Feature | What you can do |
| --- | --- |
| **Plugins and tweaks** | Browse add-ons for chat, media, accessibility, voice, shortcuts, and interface changes. Use platform and category filters to find compatible plugins. |
| **Themes and fonts** | Change palettes, chat backgrounds, and typography. Supported formats include CX themes, mobile JSON, and compatible BetterDiscord CSS on desktop. |
| **FakeProfile / Profile Studio** | Edit name fonts and effects, avatar, animated banner, bio, colors, badges, decorations, profile effects, and nameplates. Preview and save looks. Mobile includes **277 archived avatar decorations**. |
| **Local previews** | Use FakeFriends by Discord user ID, FakeRoles, local conversation previews, FakeOrbs, FakeGift, and other cosmetic tools where supported. |
| **Sync and backup** | Sync supported settings with CloudSync. Select NimBack for mobile plugin backups where offered. |
| **BotCord** | Open a separate workspace for Discord bots you manage. Available actions depend on the build and the bot’s permissions. |
| **CX** | Import or build a `.cx` plugin or theme. Supported clients review permissions before enabling CX add-ons. [CX documentation](https://getcloudcord.com/cx/) · [Source examples](examples/cx/catalog) |

FakeProfile can keep a look on your device or share it with compatible CloudCord clients. Discord manages official badges, Nitro perks, currency, friendships, and server roles. [Feature guide](https://getcloudcord.com/features/)

## Get help

Check [platform status](https://getcloudcord.com/status) and the [installation FAQ](https://getcloudcord.com/faq). When you report a problem, include your OS, Discord and CloudCord versions, and the exact error or steps to reproduce it. [Report an issue](https://github.com/cloudcord-mod/hub/issues) · [Ask in Discord](https://discord.gg/cloudcord)

## Project repositories

| Repository | What lives there |
| --- | --- |
| [Release Hub](https://github.com/cloudcord-mod/hub) | Official downloads, shared build inputs, and runtime publication |
| [Desktop](https://github.com/cloudcord-mod/desktop) | Desktop runtime, Windows installer, browser extensions, and userscript |
| [Android](https://github.com/cloudcord-mod/android) | CloudCord Manager, patcher, and loader integration |
| [iOS](https://github.com/cloudcord-mod/ios) | Native iOS loader, shared mobile runtime, and packaging |
| [macOS](https://github.com/cloudcord-mod/macos) | Apple silicon and Intel preview packaging |
| [Linux](https://github.com/cloudcord-mod/linux) | Linux installer packages and release automation |
| [Plugins](https://github.com/cloudcord-mod/plugins) | Mobile packages, categorized source, and attribution |

Open pull requests in the repo for the component you’re changing. Release Hub integrates reviewed platform changes and runs the [official build workflows](.github/workflows). [Project and citation guide](ENTITY.md)

## Credits

**CloudCord is maintained by [Xohus](https://xohus.lol/)**, with contributions from the people who build, test, translate, and support it.

- **Desktop foundations and plugins** come from [Sincord](https://github.com/sincord/sincord), [Vencord](https://github.com/Vendicated/Vencord), [Equicord](https://github.com/Equicord/Equicord), and [Endcord](https://github.com/Endcord/Endcord) and their contributors. Sincord contributors also helped lay the groundwork for Fake Profile. [Desktop credits](https://github.com/cloudcord-mod/hub/blob/main/desktop/client/CREDITS.md)
- **Mobile runtime and loaders** build on Vendetta, Bunny, [Kettu](https://codeberg.org/cocobo1/Kettu), and [RainTweak](https://codeberg.org/raincord/RainTweak). The Android Manager builds on work from Aliucord, Vendetta, and Raincord Manager, with [KettuXposed](https://github.com/C0C0B01/KettuXposed) used in the Android build. [Mobile credits](https://github.com/cloudcord-mod/hub/blob/main/ios/docs/CREDITS.md) · [RainTweak notice](https://github.com/cloudcord-mod/hub/blob/main/ios/native-ios/RAIN-NOTICE.md)
- **Community add-ons** credit their original plugin and theme authors. Thanks to [BetterDiscord](https://github.com/BetterDiscord/BetterDiscord) and its community for add-ons, theme compatibility, and inspiration for the add-on cards and theme store. [CX author notices](https://github.com/cloudcord-mod/hub/tree/main/examples/cx/catalog)
- **README layout** takes inspiration from [Foldcord](https://github.com/ffolded/Foldcord) by folded and Xohus.

## License

CloudCord’s original branding, artwork, and other covered original work are governed by the [CloudCord license](https://github.com/cloudcord-mod/hub/blob/main/license). Upstream-derived components retain their applicable licenses. See the [desktop GPL license](https://github.com/cloudcord-mod/hub/blob/main/desktop/client/LICENSE), [Android OSL license](https://github.com/cloudcord-mod/hub/blob/main/android/LICENSE), [Rain loader OSL license](https://github.com/cloudcord-mod/hub/blob/main/ios/native-ios/RAIN-LICENSE), and [mobile runtime BSD license](https://github.com/cloudcord-mod/hub/blob/main/ios/runtime/LICENSE).

<div align="center">
  <sub>An independent community project for Discord.</sub>
</div>
