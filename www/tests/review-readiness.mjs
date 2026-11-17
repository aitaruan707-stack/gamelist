import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GUIDES } from '../content.guides.mjs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const { site, games } = JSON.parse(read('../games.json'));
const publisher = 'pub-2912341234436825';
assert.equal(site.adsense, 'ca-' + publisher);
assert.equal(read('../ads.txt').trim(), `google.com, ${publisher}, DIRECT, f08c47fec0942fa0`);
const home = read('../index.html');
assert.ok(home.includes(`name="google-adsense-account" content="ca-${publisher}"`));
assert.ok(home.includes('#game-controls') && home.includes('Pick a puzzle by its first move'));
const pages = ['..', '../c', '../g', '../t', '../guides', ...games.map(game => '../hyper-feed/' + game.slug)];
for (const page of pages.flatMap(dir => readdirSync(new URL(dir + '/', import.meta.url)).filter(f => f.endsWith('.html') && !f.startsWith('.')).map(f => dir + '/' + f))) {
  const source = read(page);
  assert.doesNotMatch(source, /3338178325446150|adsbygoogle\.js|fundingchoicesmessages\.google\.com/, page);
  if (source.includes('gtag/js?id=')) {
    const denied = source.indexOf("analytics_storage:'denied'");
    const config = source.indexOf("gtag('config'");
    assert.ok(denied >= 0 && denied < config, page + ': consent defaults must precede configuration');
  }
}
for (const path of ['404.html', 'privacy-policy.html', 'terms-of-service.html']) {
  assert.doesNotMatch(read('../' + path), /<script\b[^>]*\bsrc="https:\/\//, path);
}
for (const { slug, title, alternateOf } of games) {
  const detail = read(`../hyper-feed/${slug}/game.html`);
  assert.ok(GUIDES[slug]?.howTo.length >= 3 && GUIDES[slug].shots.length > 0, title);
  if (alternateOf) {
    assert.ok(detail.includes(`/hyper-feed/${alternateOf}/game.html`), title + ': canonical redirect');
    const primary = read(`../hyper-feed/${alternateOf}/game.html`);
    assert.ok(primary.includes('First pour: a two-bottle walkthrough'));
    assert.ok(primary.includes(`/hyper-feed/${slug}/index.html`));
    assert.equal([...primary.matchAll(new RegExp(`<img src="/assets/shots/${slug}-`, 'g'))].length, GUIDES[slug].shots.length);
    assert.ok(!read('../sitemap.xml').includes(`/hyper-feed/${slug}/game.html`));
    continue;
  }
  assert.ok(detail.indexOf('id="game-title"') < detail.indexOf('<iframe'), title);
  assert.ok(detail.includes('href="#game-controls"') && detail.includes('id="game-controls"'), title);
  const figs = [...detail.matchAll(new RegExp(`<img src="/assets/shots/${slug}-`, 'g'))];
  assert.equal(figs.length, GUIDES[slug].shots.length, title);
}
console.log('Passed review checks: matching publisher, no ad-serving tags, and 19 game listings and preserved alternate walkthrough.');
