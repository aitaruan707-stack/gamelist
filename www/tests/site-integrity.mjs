import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ARTICLES } from '../content.articles.mjs';
import { NEW_ARTICLES, ARTICLE_DETAILS } from '../content.expansion.mjs';
import { EVIDENCE } from '../content.evidence.mjs';
import { GAMES } from '../content.games.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const site = JSON.parse(read('site.json'));
const origin = `https://${site.domain}`;
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const articles = [...ARTICLES, ...NEW_ARTICLES];
const evidenceSlugs = ['sorting-puzzles', 'browser-game-save-data', 'keyboard-controls-not-working'];
const evidenceCovers = { 'sorting-puzzles': 'sorting', 'browser-game-save-data': 'saves', 'keyboard-controls-not-working': 'keyboard' };
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const countWords = text => text.trim().split(/\s+/).filter(Boolean).length;
assert.deepEqual(Object.keys(EVIDENCE).sort(), evidenceSlugs.toSorted(), 'Three original explainers remain published');
assert.equal(GAMES.length, 10, 'Ten playable puzzle games published');
assert.equal(new Set(urls).size, articles.length + GAMES.length + 13);
assert.ok(read('robots.txt').includes(origin + '/sitemap.xml'));
assert.equal(read('ads.txt').trim(), `google.com, ${site.publisher.slice(3)}, DIRECT, f08c47fec0942fa0`);
assert.ok(read('llms.txt').includes(origin + '/games.html'), 'llms.txt lists games lobby for GEO');
assert.ok(read('sitemap.xml').includes(origin + '/games.html'), 'sitemap includes games lobby');
assert.ok(GAMES.every(g => read('sitemap.xml').includes(origin + '/games/' + g.slug + '.html')), 'sitemap lists every game');
const retired = ['hyper-feed/', 'g/', 'c/', 't/', 'assets/relay/', 'assets/covers/', 'assets/shots/', 'play.html', 'games.json', 'channels.json', 'site-game.mjs', 'games/relay-garden.html'];
for (const path of retired) assert.ok(!existsSync(new URL(path, root)), path);
let documents = 0;
const titles = new Set();
for (const section of ['', 'guides/', 'topics/', 'games/']) {
  for (const file of readdirSync(new URL(section, root)).filter(f => f.endsWith('.html'))) {
    const path = section + file;
    const html = read(path);
    documents++;
    assert.doesNotMatch(html, /<iframe\b|adsbygoogle\.js|fundingchoicesmessages|3338178325446150|games-data|Relay Garden/i, path);
    if (section !== 'games/') {
      assert.doesNotMatch(html, /<canvas\b|VideoGame/i, path);
    }
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path + ': single primary heading');
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title), path + ': unique title');
    titles.add(title);
    if (file === '404.html') {
      assert.ok(html.includes('noindex, follow'));
    } else {
      const url = origin + '/' + (file === 'index.html' ? '' : path);
      assert.ok(html.includes(`rel="canonical" href="${url}"`), path + ': canonical');
      assert.ok(urls.includes(url), path + ': sitemap');
      const structured = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      const graph = structured['@graph'];
      assert.ok(graph.some(node => node['@type'] === 'Organization'));
      assert.ok(graph.some(node => node['@type'] === 'WebSite'));
      if (section === 'guides/') {
        const article = articles.find(a => a.slug + '.html' === file);
        const data = graph.find(node => node['@type'] === 'Article');
        assert.equal(data.headline, article.title);
        assert.equal(data.abstract, ARTICLE_DETAILS[article.slug].answer);
        assert.ok(data.wordCount >= 500, path + ': substantial readable content');
        assert.ok(html.includes(`datetime="${data.dateModified}"`));
        assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList'));
        assert.equal([...html.matchAll(/\bid="quick-answer"/g)].length, 1, path + ': one short answer');
        assert.match(html, /<section\b[^>]*class="[^"]*\bquick-answer\b[^"]*"[^>]*id="quick-answer"/, path + ': short answer styling');
        const answerPosition = html.indexOf('id="quick-answer"');
        const coverPosition = html.indexOf('<figure class="article-cover"');
        assert.ok(answerPosition > html.indexOf('<header class="article-header"') && answerPosition < coverPosition, path + ': answer precedes decorative cover');
        assert.ok(html.includes('id="questions"'));
        const detail = ARTICLE_DETAILS[article.slug];
        const evidence = EVIDENCE[article.slug];
        const references = [...new Map([...detail.references, ...(evidence?.references || [])].map(ref => [ref.url, ref])).values()];
        assert.deepEqual(data.citation, references.map(ref => ref.url), path + ': all sources included in metadata');
        for (const ref of references) {
          const source = new URL(ref.url);
          assert.equal(source.protocol, 'https:', path + ': source uses HTTPS');
          assert.ok(source.hostname && ref.title.trim(), path + ': named source');
          assert.ok(html.includes(escapeHtml(ref.url)) && html.includes(escapeHtml(ref.title)), path + ': visible source ' + ref.url);
        }
        if (evidence) {
          assert.equal([...html.matchAll(/\bid="worked-example"/g)].length, 1, path + ': one original explainer');
          assert.match(html, /<section\b[^>]*id="worked-example"[^>]*aria-labelledby="worked-example-heading"/, path + ': labelled explainer');
          assert.ok(html.includes(`<h2 id="worked-example-heading">${escapeHtml(evidence.heading)}</h2>`), path + ': explainer heading');
          assert.ok(html.includes(`<a href="#worked-example">${escapeHtml(evidence.heading)}</a>`), path + ': explainer TOC entry');
          assert.ok(html.includes(escapeHtml(evidence.summary)), path + ': explainer direct summary');
          assert.ok(html.includes('href="/assets/css/evidence.css"'), path + ': explainer stylesheet');
          assert.match(evidence.html, /<figure\b[^>]*class="[^"]*\bevidence-figure\b/, path + ': selectable HTML diagram');
          assert.match(evidence.html, /<figcaption>[^<]+<\/figcaption>/, path + ': diagram explanation');
          assert.match(evidence.html, /<details class="evidence-method"><summary>How we checked this<\/summary><p>.+<\/p><\/details>/s, path + ': original method and limitations');
          assert.ok(html.includes(evidence.html), path + ': complete explainer published as static HTML');
          for (const [, href] of evidence.html.matchAll(/\bhref="(https:[^"]+)"/g)) {
            assert.ok(references.some(ref => escapeHtml(ref.url) === href), path + ': inline source represented in source list');
          }
          // Catch omitted new content without fixing the metadata to one editorial word total.
          const sections = [...article.sections, ...(detail.sections || [])];
          const baselineWords = countWords([detail.answer, ...sections.flatMap(([heading, paragraphs]) => [heading, ...paragraphs]), ...detail.faq.flatMap(q => [q.question, q.answer])].join(' '));
          const extraWords = countWords([evidence.heading, evidence.summary, evidence.html.replace(/<[^>]*>/g, ' ')].join(' '));
          assert.ok(extraWords > 150, path + ': original explainer has substantive text');
          assert.ok(data.wordCount >= baselineWords + Math.floor(extraWords * 0.9), path + ': word count includes original explainer');
          const byline = html.match(/<div class="article-byline">(.*?)<\/div>/s)[1];
          assert.ok(byline.includes(`${Math.max(2, Math.ceil(data.wordCount / 220))} min read`), path + ': reading time follows expanded article');
          const cover = html.match(/<figure class="article-cover">(.*?)<\/figure>/s)[1];
          const artwork = evidenceCovers[article.slug];
          for (const [suffix, width] of [['-thumb', 360], ['-small', 720], ['', 1440]]) {
            const asset = `assets/fantasy/${artwork}${suffix}.webp`;
            assert.ok(existsSync(new URL(asset, root)), path + ': responsive cover ' + asset);
            assert.ok(cover.includes(`/${asset} ${width}w`), path + ': responsive cover candidate ' + width);
          }
        } else {
          assert.ok(!html.includes('id="worked-example"'), path + ': no unrelated explainer');
        }
      }
      if (section === 'games/') {
        const game = GAMES.find(g => g.slug + '.html' === file);
        assert.ok(game, path + ': known game');
        assert.ok(existsSync(new URL(`assets/games/${game.slug}.mjs`, root)), path + ': module script exists');
        const videoGame = graph.find(node => node['@type'] === 'VideoGame');
        assert.ok(videoGame && videoGame.name === game.title, path + ': VideoGame schema');
        assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList'), path + ': breadcrumb schema');
        assert.ok(html.includes('id="game-root"'), path + ': playable game mount');
        assert.ok(html.includes('id="questions"'), path + ': FAQ section');
        assert.ok(html.includes('id="worked-moment"'), path + ': worked moment section');
        assert.ok(html.includes('id="why-this-puzzle"'), path + ': why-included section');
        assert.ok(html.includes('Self-hosted on Zupilo'), path + ': first-party hosting badge');
        const editorial = html.match(/<div class="game-editorial-grid">(.*?)<\/div>\s*<\/article>/s)?.[1] || '';
        const textWords = countWords(editorial.replace(/<[^>]*>/g, ' '));
        assert.ok(textWords >= 450, `${path}: substantial static game copy (${textWords} words)`);
        for (const guideSlug of game.relatedGuides) {
          assert.ok(html.includes(`/guides/${guideSlug}.html`), `${path}: links to guide ${guideSlug}`);
        }
      }
    }
    for (const [, ref] of html.matchAll(/\b(?:href|src)="\/(?!\/)([^"?#]*)/g)) {
      assert.ok(existsSync(new URL(ref || 'index.html', root)), path + ': ' + ref);
      assert.ok(!retired.some(p => ref.startsWith(p)), path + ': retired link ' + ref);
    }
  }
}
assert.equal(documents, urls.length + 1);
for (const article of articles) {
  assert.equal([...read('rss.xml').matchAll(new RegExp('<guid>' + origin + '/guides/' + article.slug + '.html</guid>', 'g'))].length, 1);
  for (const related of ARTICLE_DETAILS[article.slug].related) assert.ok(articles.some(a => a.slug === related));
}
assert.equal(JSON.parse(read('vercel.json')).rewrites, undefined);
assert.ok(read('index.html').includes(`content="${site.publisher}"`));
assert.ok(!read('privacy-policy.html').includes('AdSense ad serving is disabled'));
console.log(`Verified ${urls.length} pages (${GAMES.length} games, ${articles.length} guides), answer placement, ${evidenceSlugs.length} original explainers, source links, RSS, assets and retired path removal.`);
