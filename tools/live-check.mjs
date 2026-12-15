#!/usr/bin/env node
/* Iron Gang Fitness weekly live-site check.
 *
 * Runs every Monday from .github/workflows/live-check.yml (and by hand: node tools/live-check.mjs).
 * It only reads. It never submits a form, and when it opens pages in Chrome it blocks Google Ads,
 * Google Analytics and MailerLite, so the check never counts a conversion, a form view or an ad visit.
 *
 * Checks:
 *   1. Every Squarespace page answers and holds its loader snippet exactly once, plus the Google Ads tag.
 *   2. The GitHub Pages copy of loader.js, every pages/*.html file and every asset those pages link to answers.
 *   3. The forms are still wired: the Apply and KGP pages still post to the right MailerLite forms and still
 *      fire the Google Ads conversion on success.
 *   4. In headless Chrome (when Chrome is installed): every page actually renders its content, the forms are on
 *      the page, and the free guides app shows each guide (not "Guide not found").
 * Exit code 1 if anything fails, so GitHub emails the repo owner.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SITE = 'https://www.irongangfit.com';
const GH = 'https://irongangfitness13.github.io/irongang-website';
const ADS_TAG = 'AW-594857657';
const ADS_CONVERSION = 'AW-594857657/o00jCNmMr7oZELmd05sC';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 IronGangLiveCheck';

// Squarespace URL -> the page the snippet loads, and what the rendered page must contain.
const PAGES = [
  { url: '/',         page: 'home',     marker: 'id="igf-home-root"',        probe: '#igf-home-root' },
  { url: '/apply',    page: 'apply',    marker: 'id="igf-apply-form"',       probe: '#igf-apply-form' },
  { url: '/kgp',      page: 'kgp',      marker: 'ml-subscribe-form-47548792', probe: '#mlb2-47548792 form' },
  { url: '/guides',   page: 'guides',   marker: 'id="igg"',                  probe: '#igg a.card' },
  { url: '/card',     page: 'igf-card', marker: 'id="igc"',                  probe: '#igc .save' },
  { url: '/kgp-card', page: 'card',     marker: 'class="kgpc"',              probe: '.kgpc .kgpc-btn' },
];
const FORMS = [
  { page: 'apply', needs: ['forms/201874202245990065/subscribe', 'iron-gang-training.cloudfunctions.net/submitApplication', ADS_CONVERSION], what: 'Apply form posts to MailerLite and the app, and fires the Ads conversion' },
  { page: 'kgp',   needs: ['mlb2-47548792', 'forms/202204428617385712/subscribe', ADS_CONVERSION], what: 'KGP form posts to MailerLite and fires the Ads conversion' },
];
const GUIDES = [
  { url: 'https://app.irongangfit.com/back', expect: 'Low Back' },
  { url: 'https://app.irongangfit.com/shoulder', expect: 'Shoulder' },
];

const results = [];
const pass = (area, what) => results.push({ ok: true, area, what });
const fail = (area, what, why) => results.push({ ok: false, area, what, why });

async function get(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA, 'cache-control': 'no-cache' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
      const body = await r.text();
      if (r.ok) return { status: r.status, type: r.headers.get('content-type') || '', body };
      last = { status: r.status, type: r.headers.get('content-type') || '', body };
    } catch (e) { last = { status: 0, type: '', body: '', error: e.message }; }
    await new Promise(res => setTimeout(res, 3000 * (i + 1)));
  }
  return last;
}
const count = (s, sub) => s.split(sub).length - 1;

// 1. Squarespace pages
for (const p of PAGES) {
  const r = await get(SITE + p.url);
  const area = `Squarespace ${p.url}`;
  if (r.status !== 200) { fail(area, 'page answers', `HTTP ${r.status}${r.error ? ' ' + r.error : ''}`); continue; }
  const n = count(r.body, `data-igf-page="${p.page}"`);
  if (n === 1) pass(area, `snippet for ${p.page} present once`);
  else fail(area, `snippet for ${p.page} present once`, n === 0 ? 'snippet missing (page will be blank)' : `snippet appears ${n} times (page shows twice)`);
  if (r.body.includes(`${GH}/loader.js`)) pass(area, 'loader script present');
  else fail(area, 'loader script present', 'loader.js script tag missing');
  if (r.body.includes(ADS_TAG)) pass(area, 'Google Ads tag present');
  else fail(area, 'Google Ads tag present', `${ADS_TAG} missing from the site header code injection`);
}

// 2. GitHub Pages files and assets
const pageHtml = {};
const loader = await get(`${GH}/loader.js`);
loader.status === 200 && loader.body.includes('data-igf-page') ? pass('GitHub Pages', 'loader.js') : fail('GitHub Pages', 'loader.js', `HTTP ${loader.status}`);
const assets = new Set();
for (const name of [...new Set(PAGES.map(p => p.page))]) {
  const r = await get(`${GH}/pages/${name}.html`);
  if (r.status !== 200) { fail('GitHub Pages', `pages/${name}.html`, `HTTP ${r.status}`); continue; }
  pageHtml[name] = r.body;
  const marker = PAGES.find(p => p.page === name).marker;
  r.body.includes(marker) ? pass('GitHub Pages', `pages/${name}.html`) : fail('GitHub Pages', `pages/${name}.html`, `marker ${marker} missing`);
  for (const m of r.body.matchAll(/https:\/\/irongangfitness13\.github\.io\/irongang-website\/assets\/[^"')\s]+/g)) assets.add(m[0]);
}
for (const a of assets) {
  const r = await get(a);
  r.status === 200 && r.body.length > 0 ? pass('Assets', a.replace(`${GH}/`, '')) : fail('Assets', a.replace(`${GH}/`, ''), `HTTP ${r.status}`);
}

// 3. Form wiring
for (const f of FORMS) {
  const html = pageHtml[f.page];
  if (!html) { fail('Forms', f.what, `pages/${f.page}.html did not load`); continue; }
  const missing = f.needs.filter(s => !html.includes(s));
  missing.length ? fail('Forms', f.what, `missing: ${missing.join(', ')}`) : pass('Forms', f.what);
}

// 4. Rendered check in headless Chrome
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
// Trackers resolve nowhere, so a check never counts as an ad visit, a conversion or a MailerLite form view.
const BLOCK = ['*.googletagmanager.com', 'googletagmanager.com', '*.google-analytics.com', '*.googleadservices.com', '*.doubleclick.net',
  'assets.mailerlite.com', 'groot.mailerlite.com', 'connect.facebook.net', '*.facebook.com'];
// Drive one headless Chrome over the DevTools protocol: open a page, then poll what is actually visible.
async function startChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'igf-check-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
    `--user-data-dir=${profile}`, '--window-size=390,844', `--user-agent=${UA}`, `--remote-debugging-port=${port}`,
    `--host-resolver-rules=${BLOCK.map(h => `MAP ${h} 127.0.0.1`).join(', ')}`, 'about:blank'];
  if (process.platform === 'linux') args.unshift('--no-sandbox');
  const proc = spawn(chrome, args, { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try { const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); if (v.webSocketDebuggerUrl) break; } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  const stop = () => { proc.kill(); setTimeout(() => fs.rmSync(profile, { recursive: true, force: true }), 500); };
  // done(state) -> 'pass' | 'fail:<why>' | null (keep waiting); state = { text, igf, has }
  async function open(url, probe, done, waitMs = 25000) {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0; const waiting = new Map();
    ws.onmessage = m => { const d = JSON.parse(m.data); if (waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
    const send = (method, params = {}) => new Promise(res => { const n = ++id; waiting.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
    await send('Page.navigate', { url });
    const end = Date.now() + waitMs; let verdict = null, state = null;
    while (Date.now() < end && !verdict) {
      await new Promise(r => setTimeout(r, 750));
      const r = await send('Runtime.evaluate', { expression: `JSON.stringify({ text: document.body ? document.body.innerText : '', igf: (document.querySelector('[data-igf-page]') || {}).getAttribute ? document.querySelector('[data-igf-page]').getAttribute('data-igf-loaded') : null, has: ${probe ? `!!document.querySelector(${JSON.stringify(probe)})` : 'false'} })`, returnByValue: true });
      try { state = JSON.parse(r.result.result.value); verdict = done(state); } catch {}
    }
    ws.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {});
    return verdict || done(state, true) || 'fail:timed out';
  }
  return { open, stop };
}
if (!chrome) {
  fail('Rendered', 'Chrome available', 'no Chrome found, so pages were not opened (set CHROME_PATH)');
} else {
  const browser = await startChrome();
  try {
    for (const p of PAGES) {
      const v = await browser.open(SITE + p.url, p.probe, (s, final) => {
        if (s.igf === 'error' || /This page did not load/.test(s.text)) return 'fail:loader showed "This page did not load"';
        if (s.igf === 'done' && s.has) return 'pass';
        if (final) return s.igf !== 'done' ? `fail:loader never finished (state: ${s.igf})` : `fail:rendered page lacks ${p.probe}`;
        return null;
      });
      v === 'pass' ? pass(`Rendered ${p.url}`, 'page renders its content') : fail(`Rendered ${p.url}`, 'page renders its content', v.slice(5));
    }
    for (const g of GUIDES) {
      // innerText only holds visible text, so the app's hidden "Guide not found" screen does not count.
      const v = await browser.open(g.url, null, (s, final) => {
        if (/Guide not found/i.test(s.text)) return 'fail:app shows "Guide not found"';
        if (s.text.toLowerCase().includes(g.expect.toLowerCase()) && /Send me the guide|Open the guide|Start the guide/i.test(s.text)) return 'pass';
        if (final) return `fail:"${g.expect}" never appeared`;
        return null;
      });
      v === 'pass' ? pass(`Guides app ${new URL(g.url).pathname}`, 'guide shows') : fail(`Guides app ${new URL(g.url).pathname}`, 'guide shows', v.slice(5));
    }
  } finally { browser.stop(); }
}

// Report
const bad = results.filter(r => !r.ok);
const lines = [`# Iron Gang live-site check: ${bad.length ? `${bad.length} problem${bad.length > 1 ? 's' : ''}` : 'all good'}`, '',
  `${results.length - bad.length} of ${results.length} checks passed, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.`, ''];
if (bad.length) { lines.push('## Problems', ''); for (const b of bad) lines.push(`- **${b.area}**: ${b.what}. ${b.why}`); lines.push(''); }
lines.push('## Passed', ''); for (const g of results.filter(r => r.ok)) lines.push(`- ${g.area}: ${g.what}`);
const report = lines.join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
process.exit(bad.length ? 1 : 0);
