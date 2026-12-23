/**
 * docusaurus-plugin-hitsteps — Hitsteps web analytics plugin for Docusaurus.
 *
 * Injects the Hitsteps tracking loader (the same loader as the snippet from
 * Settings -> Tracking code, with automatic SPA detection) into the <head>
 * of every page via Docusaurus's `injectHtmlTags` lifecycle.
 *
 * Design limits, on purpose:
 * - The only options are `siteCode` and `enabled`.
 * - No network calls at build time: the plugin only builds a static string.
 *   The tracker itself loads in the visitor's browser, exactly like the
 *   manual install.
 * - No extra tracking, cookies or storage of its own.
 */

/** Canonical Hitsteps tracker loader origin (same host as the live snippet). */
const TRACKER_BASE = 'https://hitsteps.dev/code';

/**
 * Site codes are alphanumeric with dashes/underscores. The pattern also
 * guarantees the code can never break out of the injected script string
 * (no quotes, angle brackets, whitespace or HTML-sensitive characters).
 */
const SITE_CODE_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * Validate and normalize plugin options.
 *
 * @param {{ siteCode?: string, enabled?: boolean }} [options]
 * @returns {{ siteCode: string, enabled: boolean }} normalized options
 * @throws {TypeError} on missing/invalid options while enabled
 */
export function normalizeOptions(options = {}) {
  if (typeof options !== 'object' || options === null || Array.isArray(options)) {
    throw new TypeError('docusaurus-plugin-hitsteps: options must be an object');
  }

  const enabled = options.enabled === undefined ? true : options.enabled;
  if (typeof enabled !== 'boolean') {
    throw new TypeError('docusaurus-plugin-hitsteps: "enabled" must be a boolean');
  }

  if (!enabled) {
    // Disabled: nothing is injected, so no site code is needed.
    return { siteCode: '', enabled: false };
  }

  const siteCode = typeof options.siteCode === 'string' ? options.siteCode.trim() : '';
  if (!SITE_CODE_PATTERN.test(siteCode)) {
    throw new TypeError(
      'docusaurus-plugin-hitsteps: "siteCode" is required and must match ' +
        '/^[A-Za-z0-9_-]{1,128}$/ (the code from your Hitsteps ' +
        'Settings -> Tracking code)',
    );
  }

  return { siteCode, enabled: true };
}

/**
 * Build the async loader script injected into every page.
 *
 * Matches the current standard Hitsteps loader. Its default SPA mode detects
 * client-side navigation without counting query-only changes as page views.
 *
 * @param {string} siteCode validated site code
 * @returns {string} pure JavaScript, safe inside a <script> element
 */
export function buildLoaderScript(siteCode) {
  const { siteCode: code } = normalizeOptions({ siteCode });
  return (
    "(function(){var hstc=document.createElement('script'); hstc.src='" +
    TRACKER_BASE +
    '?code=' +
    code +
    '\';hstc.async=true;' +
    'var htssc = document.getElementsByTagName(\'script\')[0];' +
    'htssc.parentNode.insertBefore(hstc, htssc);})();'
  );
}

/**
 * Docusaurus plugin factory.
 *
 * @param {unknown} context Docusaurus load context (unused by this plugin)
 * @param {{ siteCode?: string, enabled?: boolean }} [options]
 * @returns {{ name: string, injectHtmlTags: () => { headTags?: Array<object> } }}
 */
export default function hitstepsDocusaurusPlugin(context, options = {}) {
  const normalized = normalizeOptions(options);

  return {
    name: 'docusaurus-plugin-hitsteps',
    injectHtmlTags() {
      if (!normalized.enabled) {
        return {};
      }
      return {
        headTags: [
          {
            tagName: 'script',
            // data-cfasync="false" opts the tag out of Cloudflare Rocket
            // Loader, which would otherwise defer the loader and lose
            // visitors who leave early. Docusaurus renders it onto the tag.
            attributes: { 'data-cfasync': 'false' },
            innerHTML: buildLoaderScript(normalized.siteCode),
          },
        ],
      };
    },
  };
}