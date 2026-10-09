import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const root = new URL('../', import.meta.url);

test('page has one main heading and unique anchor targets', () => {
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(target), `Missing anchor: ${target}`);
});

test('referenced local assets exist', async () => {
  const sources = [html, ...await Promise.all(['style.css', 'no-script.css'].map(name => readFile(new URL(name, root), 'utf8')))];
  for (const source of sources) {
    for (const match of source.matchAll(/(?:src|href)="(\/[^"#]+)"|url\(['"]?(\/[^)'"\s]+)['"]?\)/g)) {
      const asset = match[1] || match[2];
      const local = /^(\/images\/|\/fonts\/|\/sitemap\.xml)/.test(asset) ? `public${asset}` : asset.slice(1);
      await access(new URL(local, root));
    }
  }
});

test('sharing metadata uses absolute URLs and matches the visible role', () => {
  for (const name of ['og:image', 'og:url', 'twitter:image']) {
    const tag = html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`));
    assert(tag && tag[1].startsWith('https://'), `${name} must use an absolute URL`);
  }
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.jobTitle, 'Medical AI Engineer & Life Scientist');
  assert(html.includes('<link rel="canonical" href="https://aamik.github.io/"'));
});

test('no-script navigation is independent of JavaScript controls', async () => {
  assert(html.includes("document.documentElement.classList.add('js')"));
  assert(html.includes('href="/no-script.css"'));
  const fallback = await readFile(new URL('no-script.css', root), 'utf8');
  assert(fallback.includes('html:not(.js) .nav__links'));
  assert(fallback.includes('html:not(.js) [data-email-link]'));
});
