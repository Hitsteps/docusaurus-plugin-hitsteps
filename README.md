# docusaurus-plugin-hitsteps

See who is on your site right now, where they came from and which pages they open. Click heatmaps show you what gets their attention.

Hitsteps web analytics for [Docusaurus](https://docusaurus.io). Adds the Hitsteps
tracker to every page of your site with your Hitsteps site code — one option,
no build-time network calls.

![Hitsteps live visitors and visitor journey, example data](https://raw.githubusercontent.com/Hitsteps/docusaurus-plugin-hitsteps/main/docs/images/live-visitors.png)

![Hitsteps click heatmap on a page, example data](https://raw.githubusercontent.com/Hitsteps/docusaurus-plugin-hitsteps/main/docs/images/click-heatmap.png)

See each step for Docusaurus, including how to check your first visit, in the [Docusaurus install guide](https://www.hitsteps.com/plugin/?type=docusaurus).

New to Hitsteps? [Create your Hitsteps account](https://www.hitsteps.com/register.php?utm_source=docusaurus&utm_medium=plugin&utm_campaign=docusaurus_integration),
add your website and copy its tracking code during Setup. Choose a plan and
confirm your card to start your seven-day trial and unlock the dashboard.
Billing starts after the trial unless you cancel before it ends.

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

Find your site code on the [Setup tracking-code step](https://www.hitsteps.com/plugin/?type=docusaurus)
for your website, or under **Settings → Tracking code** if you have dashboard
access. Copy the `code=` value of the tracking snippet.

## Build and check your first visit

1. Rebuild your Docusaurus site (for example, `npm run build` with the standard
   build script) and deploy the new build.
2. Open a published documentation page in a private window or on a phone
   where your visits are not excluded. View the page source and look for
   `hitsteps.dev` to check that the tag is present. Loading the code alone
   does not confirm a recorded visit.
3. Check that the visit reached Hitsteps:

   - Signed up directly and still waiting to start your trial? Within seven
     days of signup, return to **Setup → Verify installation** on the
     tracking-code page and look for **First visit recorded**.
   - If those seven days have elapsed and your trial is still pending,
     choose a plan and confirm your card, then open a fresh test visit and
     check the live dashboard.
   - Already have dashboard access? Open the live dashboard and look for
     your test visit.

### Check navigation between docs pages

With report access, try these three steps and look for each pageview:

1. Open a documentation page (one expected pageview).
2. Follow the internal **Next** link to another documentation page (one
   expected pageview).
3. Press your browser's **Back** button (one expected pageview of the
   original page).

In a disposable test of plugin 0.1.0 with Docusaurus 3.10.2, these three
actions recorded exactly three accepted pageviews from one visitor, one per
step. The disabled control recorded zero.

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