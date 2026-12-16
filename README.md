# docusaurus-plugin-hitsteps

Hitsteps web analytics for [Docusaurus](https://docusaurus.io). Adds the Hitsteps
tracker to every page of your site with your Hitsteps site code — one option,
no build-time network calls.

New to Hitsteps? [Start your 7-day Pro trial](https://www.hitsteps.com/register.php?utm_source=docusaurus&utm_medium=plugin&utm_campaign=docusaurus_integration),
add your website and copy its tracking code from **Settings → Tracking code**.

## Install

```sh
npm install docusaurus-plugin-hitsteps
```

Remove any existing manual Hitsteps loader from your site before enabling
the plugin, so the tracker loads exactly once.

Then add the plugin to `docusaurus.config.js`:

```js
module.exports = {
  // ...your existing config
  plugins: [
    ['docusaurus-plugin-hitsteps', {
      siteCode: 'YOUR_SITE_CODE',
    }],
  ],
};
```

Find your site code in Hitsteps under **Settings → Tracking code** (it is the
`code=` value of the tracking snippet there).

## Options

| Option     | Type    | Default | Description                                      |
| ---------- | ------- | ------- | ------------------------------------------------ |
| `siteCode` | string  | —       | Your Hitsteps site code, required while enabled. |
| `enabled`  | boolean | `true`  | Set to `false` to stop injecting the tracker.    |

`enabled: false` keeps the plugin installed but injects nothing, which is
the quick way to pause tracking without touching the config structure.

## What it injects

The same async loader as the Hitsteps manual tracking snippet, pointing at
`https://hitsteps.dev/code?code=<your code>`, injected into the `<head>`
of every page through Docusaurus's `injectHtmlTags` plugin lifecycle.

The loader uses Hitsteps' automatic SPA route detection, so client-side
navigation between docs pages is counted without extra configuration.

The manual snippet you paste into a CMS also carries an identification comment
and a `<noscript>` 1×1 image fallback. Those are properties of the paste-in
snippet; Docusaurus plugins inject tags through the plugin lifecycle, so
this package injects the loader script itself.

## Privacy and build behaviour

- No network calls at build time: the plugin builds a static string from
  your options. The plugin makes no HTTP requests during a Docusaurus build.
- No extra tracking: only the standard Hitsteps tracker loads in the visitor's
  browser, exactly as with a manual install.
- The site code is validated against `^[A-Za-z0-9_-]{1,128}$`, so it can never
  break out of the injected script string.

## Compatibility

Verified against Docusaurus 3.10.2 on Node.js 24: static pages, docs pages
reached by client-side navigation, `enabled: false` and uninstall. Requires
Node.js 20 or newer.

## Uninstall

Remove the plugin entry from `docusaurus.config.js`, then run
`npm uninstall docusaurus-plugin-hitsteps` and rebuild your site.

## License

MIT © Hitsteps. See [LICENSE](LICENSE).