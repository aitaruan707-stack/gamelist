import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { privacyPolicy } from '../scripts/policies.mjs';

const read = path => readFile(new URL('../' + path,import.meta.url),'utf8');
const {video} = JSON.parse(await read('api/v1/config.json'));
const pages = [...(await read('sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(m=>new URL(m[1]).pathname.slice(1)||'index.html');

test('Each public page links to the same working privacy settings and does not preload analytics',async()=>{
  for(const path of pages) {
    const html = await read(path);
    assert.match(html,/href="\/?privacy-policy\.html#privacy-choices"/,path);
    assert.match(html,/href="\/?terms-of-service\.html"/,path);
    assert.match(html,/href="\/?contact\.html"/,path);
    assert.doesNotMatch(html,/googletagmanager\.com\/gtag|google-analytics\.com/,path);
    if(video.provider==='demo') assert.doesNotMatch(html,/adsbygoogle|doubleclick\.net|googlesyndication\.com/,path);
  }
});

test('Privacy text reflects the current provider and explains consent and withdrawal',async()=>{
  const policy=await read('privacy-policy.html');
  assert.ok(policy.includes(privacyPolicy(video)));
  assert.match(policy,/id="privacy-choices"/);
  assert.match(policy,/id="analytics-controls" hidden/);
  assert.match(policy,/data-measure="no"/);
  for(const target of ['myadcenter.google.com','optout.aboutads.info','policies.google.com/technologies/partner-sites']){
    assert.ok(policy.includes('https://'+target),target);
  }
  assert.match(policy,/previous visits to Zupilo or other websites/);
  assert.match(privacyPolicy({provider:'demo'}),/not a paid ad/);
  assert.doesNotMatch(privacyPolicy({provider:'gam'}),/not a paid ad|five-second Zupilo demonstration/);
  if(video.provider==='demo')assert.equal(video.adUnit,'');
});

test('Archived page recovery offers navigation and stays out of the sitemap',async()=>{
  const html=await read('404.html');
  assert.ok(!pages.includes('404.html'));
  assert.match(html,/name="robots" content="noindex, follow"/);
  assert.match(html,/href="\/games.html"/);
  assert.match(html,/class="genre-links"/);
});
