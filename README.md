<p align="center">
<a href="https://getcloudcord.com/"><img src="assets/readme/website/cloudcord.svg" width="100%" alt="CloudCord. A Discord setup that feels like yours."></a>
</p>

<p align="center">
<a href="https://getcloudcord.com/download/"><img src="assets/readme/website/button-get.svg" width="152" alt="Get CloudCord"></a> &nbsp; <a href="https://getcloudcord.com/plugins/"><img src="assets/readme/website/button-browse.svg" width="152" alt="Browse plugins"></a>
</p>

<p align="center">
<a href="https://getcloudcord.com/download/#windows">Windows</a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/download/#mac">macOS</a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/download/#linux">Linux</a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/download/#ios">iOS / iPadOS</a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/download/#android">Android</a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/download/#browser">Browser</a>
</p>

<p align="center">
<picture>
<source media="(max-width: 600px)" srcset="assets/readme/website/feature-preview-mobile.svg">
<img src="assets/readme/website/feature-preview.svg" width="100%" alt="CloudCord desktop settings and the archived decorations picker on Android">
</picture>
</p>

<p align="center">
<a href="https://getcloudcord.com/"><strong>15,000+ downloads</strong></a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/plugins/"><strong>2,300+ plugin listings</strong></a> &nbsp;·&nbsp; <a href="https://getcloudcord.com/themes/"><strong>270+ theme listings</strong></a>
</p>

## Make Discord feel like yours

**Plugins, themes, and fonts.** Add tools for chat, media, accessibility, or voice. Change the client with palettes, wallpapers, and fonts. The library includes CX themes, mobile JSON themes, and compatible BetterDiscord CSS on desktop. [Browse plugins](https://getcloudcord.com/plugins/) · [Browse themes](https://getcloudcord.com/themes/)

**FakeProfile and Profile Studio.** Edit name fonts and effects, avatars, animated banners, colors, badges, nameplates, and other profile details. Save and preview looks, choose whether to share them with compatible CloudCord clients, and browse **277 archived avatar decorations** on mobile.

**Local previews and utilities.** Use FakeFriends by Discord user ID, FakeRoles, FakeOrbs, FakeGift, or conversation previews where supported. CloudSync and NimBack handle supported settings and mobile plugin backups. BotCord provides a workspace for bots you manage.

**Build your own with CX.** Write a plugin or theme in a `.cx` file, then review its requested permissions when importing it. [CX docs](https://getcloudcord.com/cx/) · [Source examples](examples/cx/catalog)

Cosmetic previews change what CloudCord displays. Discord manages account perks, purchases, friendships, and permissions. Features vary by build. [Feature guide](https://getcloudcord.com/features/)

## Choose your build

Start at the [download page](https://getcloudcord.com/download/). Open **Discord Settings → CloudCord** after setup. **Simple mode** keeps Plugins, Themes, and Fonts easy to find. **Developer mode** opens advanced profile and add-on tools on supported builds.

<details>
<summary>Installation notes for every platform</summary>

- **Windows** · Run the [installer](https://getcloudcord.com/download/windows), then choose Discord Stable, PTB, or Canary. Use it again to repair, uninstall, or pin an archived build.
- **macOS** · Check **About This Mac**, then open the matching [Apple silicon](https://getcloudcord.com/download/mac/arm64) or [Intel](https://getcloudcord.com/download/mac/x64) preview DMG.
- **Linux** · Follow the [setup guide](https://getcloudcord.com/linux/) for x86_64 or ARM64. [Manual release files](https://github.com/cloudcord-mod/linux/releases/latest)
- **Android** · Follow [CloudCord Manager’s](https://getcloudcord.com/download/android) prompts to patch and install Discord.
- **iOS / iPadOS** · Sign and sideload the [standalone IPA](https://getcloudcord.com/download/ios/standalone) to keep regular Discord alongside CloudCord. The [replacement IPA](https://getcloudcord.com/download/ios) takes its place.
- **Browser** · Choose the [Chrome / Brave extension](https://getcloudcord.com/download/browser/chrome), [Firefox extension](https://getcloudcord.com/download/browser/firefox), or [userscript](https://getcloudcord.com/download/browser/userscript).

</details>

## Help and source

Check [platform status](https://getcloudcord.com/status/) and the [installation FAQ](https://getcloudcord.com/faq/). For a bug report, include your platform, Discord version, CloudCord build, and steps to reproduce. [GitHub issues](https://github.com/cloudcord-mod/hub/issues) · [Discord support](https://discord.gg/cloudcord) · [Changelog](https://getcloudcord.com/changelog/)

<details>
<summary>Project repositories and contributing</summary>

- [Desktop](https://github.com/cloudcord-mod/desktop) · Desktop runtime, Windows installer, extensions, and userscript
- [Android](https://github.com/cloudcord-mod/android) · Manager, patcher, and loader
- [iOS](https://github.com/cloudcord-mod/ios) · Native iOS loader and shared mobile runtime
- [macOS](https://github.com/cloudcord-mod/macos) · Apple silicon and Intel packaging
- [Linux](https://github.com/cloudcord-mod/linux) · Linux installer releases
- [Plugins](https://github.com/cloudcord-mod/plugins) · Installable packages, source, and author credits

Contribute in the repository for the component you want to change. Release Hub runs the [official build workflows](.github/workflows). [Project guide](ENTITY.md)

</details>

<details>
<summary>Credits and licenses</summary>

## Credits

**CloudCord is maintained by [Xohus](https://xohus.lol/)**, with contributions from the people who build, test, translate, and support it.

- **Desktop foundations and plugins** come from [Sincord](https://github.com/sincord/sincord), [Vencord](https://github.com/Vendicated/Vencord), [Equicord](https://github.com/Equicord/Equicord), and [Endcord](https://github.com/Endcord/Endcord) and their contributors. Sincord contributors also helped lay the groundwork for Fake Profile. [Desktop credits](https://github.com/cloudcord-mod/hub/blob/main/desktop/client/CREDITS.md)
- **Mobile runtime and loaders** build on Vendetta, Bunny, [Kettu](https://codeberg.org/cocobo1/Kettu), and [RainTweak](https://codeberg.org/raincord/RainTweak). The Android Manager builds on work from Aliucord, Vendetta, and Raincord Manager, with [KettuXposed](https://github.com/C0C0B01/KettuXposed) used in the Android build. [Mobile credits](https://github.com/cloudcord-mod/hub/blob/main/ios/docs/CREDITS.md) · [RainTweak notice](https://github.com/cloudcord-mod/hub/blob/main/ios/native-ios/RAIN-NOTICE.md)
- **Community add-ons** credit their original plugin and theme authors. Thanks to [BetterDiscord](https://github.com/BetterDiscord/BetterDiscord) and its community for add-ons, theme compatibility, and inspiration for the add-on cards and theme store. [CX author notices](https://github.com/cloudcord-mod/hub/tree/main/examples/cx/catalog)
- **README layout** takes inspiration from [Foldcord](https://github.com/ffolded/Foldcord) by folded and Xohus.

## License

CloudCord’s original branding, artwork, and other covered original work are governed by the [CloudCord license](https://github.com/cloudcord-mod/hub/blob/main/license). Upstream-derived components retain their applicable licenses. See the [desktop GPL license](https://github.com/cloudcord-mod/hub/blob/main/desktop/client/LICENSE), [Android OSL license](https://github.com/cloudcord-mod/hub/blob/main/android/LICENSE), [Rain loader OSL license](https://github.com/cloudcord-mod/hub/blob/main/ios/native-ios/RAIN-LICENSE), and [mobile runtime BSD license](https://github.com/cloudcord-mod/hub/blob/main/ios/runtime/LICENSE).

</details>

<p align="center"><sub>Independent Discord mod · <a href="https://unsplash.com/photos/blue-sky-with-soft-white-clouds-J0EQhkLYY-k">Sky photo by Liana S</a></sub></p>
