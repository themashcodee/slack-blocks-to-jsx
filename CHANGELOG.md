# Changelog

## [1.12.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.12.0...v1.12.1) (2026-12-22)


### Bug Fixes

* match Slack's card spacing and dark button hover ([#176](https://github.com/themashcodee/slack-blocks-to-jsx/issues/176)) ([dcad99b](https://github.com/themashcodee/slack-blocks-to-jsx/commit/dcad99b72d99fa8bb3ef3e8168a18bb3f7c08db0))

## [1.12.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.11.2...v1.12.0) (2026-12-22)


### Features

* halve the bundle and draw markdown as Slack does ([#174](https://github.com/themashcodee/slack-blocks-to-jsx/issues/174)) ([cdf15e0](https://github.com/themashcodee/slack-blocks-to-jsx/commit/cdf15e0a2481cb3c07de1a6346e94135cbf85ac8))

## [1.11.2](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.11.1...v1.11.2) (2026-12-22)


### Bug Fixes

* show Slack dates in the viewer's time zone without a hydration mismatch ([#172](https://github.com/themashcodee/slack-blocks-to-jsx/issues/172)) ([45f2ae9](https://github.com/themashcodee/slack-blocks-to-jsx/commit/45f2ae91611b3ea5857c54086f061ec06327f979))

## [1.11.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.11.0...v1.11.1) (2026-12-22)


### Bug Fixes

* stretch a static_select across its input block, as Slack does ([#170](https://github.com/themashcodee/slack-blocks-to-jsx/issues/170)) ([5ea1ca5](https://github.com/themashcodee/slack-blocks-to-jsx/commit/5ea1ca5bd747a39b123e7afa1086cd592ba719a2))

## [1.11.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.10.0...v1.11.0) (2026-12-22)


### Features

* draw cards as Slack does and export SlackIcon ([#167](https://github.com/themashcodee/slack-blocks-to-jsx/issues/167)) ([73f9e92](https://github.com/themashcodee/slack-blocks-to-jsx/commit/73f9e921f91f02ab4fdc56eb598f2eb7eb99d379))
* rebuild static_select from Slack's real rendering ([#169](https://github.com/themashcodee/slack-blocks-to-jsx/issues/169)) ([e831a23](https://github.com/themashcodee/slack-blocks-to-jsx/commit/e831a237ed8d54994f83d220378f6db7a0871506))

## [1.10.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.9.0...v1.10.0) (2026-12-22)


### Features

* render card slack_icon and order card buttons as Slack does ([#165](https://github.com/themashcodee/slack-blocks-to-jsx/issues/165)) ([5cae1da](https://github.com/themashcodee/slack-blocks-to-jsx/commit/5cae1dad2c5e3e9e04253efc33ff87f9e90574d7))

## [1.9.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.8.0...v1.9.0) (2026-12-22)


### Features

* render card subtext and static_select show_search_input ([#163](https://github.com/themashcodee/slack-blocks-to-jsx/issues/163)) ([d7d4733](https://github.com/themashcodee/slack-blocks-to-jsx/commit/d7d4733367566a61df0e12b7c936e5b51e8c5aa0))

## [1.8.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.7.0...v1.8.0) (2026-12-21)


### Features

* render the question block ([#161](https://github.com/themashcodee/slack-blocks-to-jsx/issues/161)) ([9818cf7](https://github.com/themashcodee/slack-blocks-to-jsx/commit/9818cf7fce3571b72140e8b637f15629e431a703))

## [1.7.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.6.3...v1.7.0) (2026-12-16)


### Features

* render tag rich text elements and show text for unknown ones ([cd8176b](https://github.com/themashcodee/slack-blocks-to-jsx/commit/cd8176b17bcc481a71285f0637516837c8707497))
* render tag rich text elements and show text for unknown ones ([91fd251](https://github.com/themashcodee/slack-blocks-to-jsx/commit/91fd251ea3cc2564ac0cf3eb3ed0814a9765bd2a))

## [1.6.3](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.6.2...v1.6.3) (2026-12-09)


### Bug Fixes

* give each markdown block its own footnote heading id ([592a8b5](https://github.com/themashcodee/slack-blocks-to-jsx/commit/592a8b58860029de37f69af2ca4cbfe431e6d413))

## [1.6.2](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.6.1...v1.6.2) (2026-12-08)


### Bug Fixes

* confirm overlay covers the viewport, paints in focus order, traps per document ([b499872](https://github.com/themashcodee/slack-blocks-to-jsx/commit/b49987219cc86fb86662536403fd96a55deb32a6))
* header time hydrates across time zones (UTC first, viewer-local after mount) ([25e0eb2](https://github.com/themashcodee/slack-blocks-to-jsx/commit/25e0eb2ce9fcc911f3595c38d18b2d54b230028d))
* markdown footnote links reach their targets and stay in the page ([6a178ff](https://github.com/themashcodee/slack-blocks-to-jsx/commit/6a178ffafefeb1643a715e6b99a920dfdc9bfbce))
* mentions resolve users and channels passed after the first render ([e17db0f](https://github.com/themashcodee/slack-blocks-to-jsx/commit/e17db0fc2df2ee9f990b6b9d425863566042ba83))
* only the newest confirm dialog holds focus ([ae29853](https://github.com/themashcodee/slack-blocks-to-jsx/commit/ae29853ea610392bc487a9231533338fec075fa5))
* radio groups stay separate across independently hydrated roots ([25178b1](https://github.com/themashcodee/slack-blocks-to-jsx/commit/25178b1820d02f3f0222bf873bfd380195ed6602))
* select, radio and checkbox payloads carry only known option fields, no url ([e016b96](https://github.com/themashcodee/slack-blocks-to-jsx/commit/e016b9660d563176b873c9867b73491ff4bd2c14))
* users_select closes on outside clicks per instance, not by shared ids ([521ed08](https://github.com/themashcodee/slack-blocks-to-jsx/commit/521ed0835b0a4deed9f77ce80c5c39e9ee5ab1fe))
* video iframeProps is an allowlist, never a URL, inline document or raw HTML ([8aa3559](https://github.com/themashcodee/slack-blocks-to-jsx/commit/8aa3559ca6abc614ff930b6621b9ba2de2567dba))

## [1.6.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.6.0...v1.6.1) (2026-12-08)


### Bug Fixes

* 🐛 harden Modal state, confirms, overflow and input resets ([40cf14f](https://github.com/themashcodee/slack-blocks-to-jsx/commit/40cf14f3cb058aad1972a65abafa6816af2d551b))

## [1.6.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.5.1...v1.6.0) (2026-12-08)


### Features

* ✨ add Modal component and hooks.onAction for interactive previews ([40ac2e0](https://github.com/themashcodee/slack-blocks-to-jsx/commit/40ac2e02ada0029676d362b0e0b10c67bcc34005))

## [1.5.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.5.0...v1.5.1) (2026-11-11)


### Bug Fixes

* 🐛 render a container's rich_text_title and show a plain title as typed ([c4ddb46](https://github.com/themashcodee/slack-blocks-to-jsx/commit/c4ddb46b35a6bc800565c172791ab7bac55fa227))
* 🐛 render a container's rich_text_title and show a plain title as typed ([4029149](https://github.com/themashcodee/slack-blocks-to-jsx/commit/40291493fd53760f7b9a882f7480d134c12f7d71))

## [1.5.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.4.1...v1.5.0) (2026-11-07)


### Features

* ✨ render message_mention rich text elements as links ([46b2ef7](https://github.com/themashcodee/slack-blocks-to-jsx/commit/46b2ef7dad2368292c7e5d312ad864ca39104236))
* ✨ render message_mention rich text elements as links ([1081f70](https://github.com/themashcodee/slack-blocks-to-jsx/commit/1081f70e0f89cc0d0abb4286bcd4f70632e935b9))

## [1.4.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.4.0...v1.4.1) (2026-11-03)


### Bug Fixes

* centre picker carets and input placeholders without translate ([1cafb12](https://github.com/themashcodee/slack-blocks-to-jsx/commit/1cafb127e11f33ab7b642177cbd817325432ec08))
* centre picker carets and input placeholders without translate ([06413b7](https://github.com/themashcodee/slack-blocks-to-jsx/commit/06413b7dc06b5760ed9a660007abe69741b29813))

## [1.4.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.3.0...v1.4.0) (2026-10-31)


### Features

* ✨ support the Slack layout and auth_provider blocks ([ac069c4](https://github.com/themashcodee/slack-blocks-to-jsx/commit/ac069c4d6a3b4fcedca4c6c490bea77e7b1645d5))
* ✨ support the Slack layout and auth_provider blocks ([e597fc4](https://github.com/themashcodee/slack-blocks-to-jsx/commit/e597fc4dc68f2f762f8dc873b36ac84aa2630c35))
* 🔒 allowlist URL schemes at every href/src sink ([74393b8](https://github.com/themashcodee/slack-blocks-to-jsx/commit/74393b81a61d69383396c7c9d42fb11c4f293e8f))

## [1.3.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.2.1...v1.3.0) (2026-10-25)


### Features

* ✨ render raw_number cells in the table block ([56bbc24](https://github.com/themashcodee/slack-blocks-to-jsx/commit/56bbc24c37dc4cee9b1cfd1ef951fbe732b41f81))
* ✨ render raw_number cells in the table block ([e25d390](https://github.com/themashcodee/slack-blocks-to-jsx/commit/e25d3908dae98a062d8eb773584a5d6e5a7e6c99))


### Bug Fixes

* type alert icons as ReactElement for @types/react 19 ([3079c29](https://github.com/themashcodee/slack-blocks-to-jsx/commit/3079c293422365c6ac5c6ec4c06629ea42e82027))

## [1.2.1](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.2.0...v1.2.1) (2026-10-13)


### Bug Fixes

* 🐛 rotate chevrons with inline transforms so Tailwind v4 hosts don't double them ([850c22e](https://github.com/themashcodee/slack-blocks-to-jsx/commit/850c22e039da748e963eddae40c3303f5aa1ce46))
* rotate chevrons with inline transforms so Tailwind v4 hosts don't double them ([76e6e1a](https://github.com/themashcodee/slack-blocks-to-jsx/commit/76e6e1a4e96d7eee6f66670d945dde01f6d3a6f3))

## [1.2.0](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.1.2...v1.2.0) (2026-10-13)


### Features

* ✨ support the Slack data_table block ([b4c14b1](https://github.com/themashcodee/slack-blocks-to-jsx/commit/b4c14b125e9204fda7eaee4a75d945bbf25769d9))
* ✨ support the Slack data_table block ([ee760a1](https://github.com/themashcodee/slack-blocks-to-jsx/commit/ee760a13a8a378282ae247c871248eb89cbe6488))
* load an arbitrary build in the playground via ?package= ([f2cc2e0](https://github.com/themashcodee/slack-blocks-to-jsx/commit/f2cc2e0d6f3df7bdbfbdba411fe8b04d61bed08e))


### Bug Fixes

* 🔒 restrict playground build loading to esm.sh and pkg.pr.new ([02edcac](https://github.com/themashcodee/slack-blocks-to-jsx/commit/02edcacca73fbf054779a33836566228035795c1))
* harden the playground's ?package= build loader ([df4498c](https://github.com/themashcodee/slack-blocks-to-jsx/commit/df4498cd1429e76d80067e559533346ed31e52e2))

## [1.1.2](https://github.com/themashcodee/slack-blocks-to-jsx/compare/v1.1.1...v1.1.2) (2026-08-16)


### Bug Fixes

* 🐛 match release-please tags to the repo's existing v* tags ([02baa54](https://github.com/themashcodee/slack-blocks-to-jsx/commit/02baa54b0fa6df6eec1b06522981e97de31925ee))
* 🐛 match release-please tags to the repo's existing v* tags ([cb52ff0](https://github.com/themashcodee/slack-blocks-to-jsx/commit/cb52ff0634758cd800e370ef033558e15898c7f4))
* 🐛 repair pnpm playground:build and run it in CI ([790ad85](https://github.com/themashcodee/slack-blocks-to-jsx/commit/790ad85a69f3ac77007a1a629e7235b0a4c8991b))
* 🐛 stack rich_text sections on their own lines ([54846bf](https://github.com/themashcodee/slack-blocks-to-jsx/commit/54846bfdc5c738965325e4a8883a90beebe39b62))
* 🐛 stack rich_text sections on their own lines ([93a7515](https://github.com/themashcodee/slack-blocks-to-jsx/commit/93a75153bbee13a38f81deb4f1035b55efb4575d))
* 🐛 stop bullet lists from seeding ordered list numbering ([c7da9f5](https://github.com/themashcodee/slack-blocks-to-jsx/commit/c7da9f5f1795001103d9b626a0e217b7d3f19e85))
* 🐛 stop bullet lists from seeding ordered list numbering ([6d4ccaa](https://github.com/themashcodee/slack-blocks-to-jsx/commit/6d4ccaaf4c2d36fa17ddea114964e0e9875bf92b))
* repair pnpm playground:build and run it in CI ([ed2733a](https://github.com/themashcodee/slack-blocks-to-jsx/commit/ed2733ad14e50ae5cad7abd87f8c6f3852e8c058))
