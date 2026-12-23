# Changelog

All notable changes to this project are documented in this file.

## 0.1.1 - 2026-12-23

- Added the Cloudflare Rocket Loader opt-out (`data-cfasync="false"`) to the Hitsteps tracking tag.

## 0.1.0 - 2026-12-16

- Initial release of the Hitsteps web analytics plugin for Docusaurus.
- Injects the standard Hitsteps async loader (automatic SPA route detection)
  into the `<head>` of every page via `injectHtmlTags`.
- Options: `siteCode` (required while enabled) and `enabled` (default `true`).
- No build-time network calls; zero runtime dependencies.
- Verified against Docusaurus 3.10.2 on Node.js 24: static pages, docs pages via
  client-side navigation, `enabled: false` and uninstall cases.