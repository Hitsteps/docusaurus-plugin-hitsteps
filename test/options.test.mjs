import test from 'node:test';
import assert from 'node:assert/strict';
import hitstepsPlugin, { normalizeOptions, buildLoaderScript } from '../index.js';

const CODE = 'abc123DEF-456_x';

test('normalizeOptions defaults enabled to true', () => {
  const o = normalizeOptions({ siteCode: CODE });
  assert.equal(o.enabled, true);
  assert.equal(o.siteCode, CODE);
});

test('normalizeOptions requires a siteCode while enabled', () => {
  assert.throws(() => normalizeOptions({}), /siteCode/);
  assert.throws(() => normalizeOptions({ siteCode: '   ' }), /siteCode/);
  assert.throws(() => normalizeOptions({ siteCode: 42 }), /siteCode/);
});

test('normalizeOptions rejects characters that could break out of the script string', () => {
  const bad = [
    'a b',
    "a'b",
    'a"b',
    'a<b',
    'a>b',
    'a\nb',
    'a/b',
    'a?b=c',
    'a&b',
    'a;b',
    'a`b',
    'a\\b',
    '</script>',
    '<script>alert(1)</script>',
  ];
  for (const value of bad) {
    assert.throws(
      () => normalizeOptions({ siteCode: value }),
      /siteCode/,
      `accepted unsafe siteCode ${JSON.stringify(value)}`,
    );
  }
});

test('normalizeOptions trims surrounding whitespace', () => {
  assert.equal(normalizeOptions({ siteCode: `  ${CODE}  ` }).siteCode, CODE);
});

test('normalizeOptions allows dashes and underscores up to 128 characters', () => {
  assert.equal(normalizeOptions({ siteCode: 'x'.repeat(128) }).siteCode.length, 128);
  assert.throws(() => normalizeOptions({ siteCode: 'x'.repeat(129) }), /siteCode/);
});

test('normalizeOptions does not need a siteCode when disabled', () => {
  const o = normalizeOptions({ enabled: false });
  assert.equal(o.enabled, false);
  assert.equal(o.siteCode, '');
  // Even an invalid code is inert while disabled, because nothing is injected.
  assert.equal(normalizeOptions({ enabled: false, siteCode: 'a b' }).siteCode, '');
});

test('normalizeOptions rejects non-boolean enabled and non-object options', () => {
  assert.throws(() => normalizeOptions({ siteCode: CODE, enabled: 'yes' }), /enabled/);
  assert.throws(() => normalizeOptions(null), /object/);
  assert.throws(() => normalizeOptions([]), /object/);
  assert.throws(() => normalizeOptions('siteCode'), /object/);
});

test('buildLoaderScript targets the standard hitsteps.dev loader URL', () => {
  const s = buildLoaderScript(CODE);
  assert.ok(s.includes('https://hitsteps.dev/code?code=' + CODE));
  // No explicit spa flag: the standard URL serves automatic SPA route mode.
  assert.ok(!s.includes('spa='));
});

test('buildLoaderScript is the async insertBefore loader', () => {
  const s = buildLoaderScript(CODE);
  assert.ok(s.includes("document.createElement('script')"));
  assert.ok(s.includes('hstc.async=true'));
  assert.ok(s.includes('getElementsByTagName'));
  assert.ok(s.includes('insertBefore'));
});

test('buildLoaderScript is safe inline: no script-close sequence', () => {
  const s = buildLoaderScript(CODE);
  assert.ok(!s.includes('</script>'));
  assert.ok(!s.includes('</SCRIPT>'));
  assert.throws(() => buildLoaderScript('a b'), /siteCode/);
});

test('plugin factory returns the Docusaurus plugin contract', () => {
  const p = hitstepsPlugin({}, { siteCode: CODE });
  assert.equal(p.name, 'docusaurus-plugin-hitsteps');
  assert.equal(typeof p.injectHtmlTags, 'function');
});

test('injectHtmlTags adds exactly one inline loader script to the head', () => {
  const p = hitstepsPlugin({}, { siteCode: CODE });
  const tags = p.injectHtmlTags({});
  assert.equal(Array.isArray(tags.headTags), true);
  assert.equal(tags.headTags.length, 1);
  const [tag] = tags.headTags;
  assert.equal(tag.tagName, 'script');
  // The tag carries the Cloudflare Rocket Loader opt-out.
  assert.deepEqual(tag.attributes, { 'data-cfasync': 'false' });
  assert.equal(tag.innerHTML, buildLoaderScript(CODE));
  assert.ok(!tags.bodyTags);
});

test('injectHtmlTags injects nothing when disabled', () => {
  const p = hitstepsPlugin({}, { enabled: false });
  const tags = p.injectHtmlTags({});
  assert.deepEqual(tags, {});
});

test('plugin factory validates options at load time', () => {
  assert.throws(() => hitstepsPlugin({}, {}), /siteCode/);
  assert.throws(() => hitstepsPlugin({}, { siteCode: CODE, enabled: 'yes' }), /enabled/);
});