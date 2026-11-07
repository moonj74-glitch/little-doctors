'use strict';
// Browser checks for v1.6 (file name kept from v1.5.1) in headless Chromium (Playwright), served with the exact _headers
// Content-Security-Policy. Not Safari, not a phone: real-device testing is separate.
//   node tests/browser-v151.js      (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'));
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/legacy-save.json'));
// The /* block of _headers, as the host would send it.
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
assert.ok(headers['Content-Security-Policy'], '_headers has a Content-Security-Policy');
const KEY = 'littleDoctors.save.v3';
let checks = 0;
const check = (name, ok, extra) => { assert.ok(ok, name + (extra ? ' :: ' + extra : '')); checks++; console.log('PASS  ' + name); };

(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === '/' || q.url.startsWith('/?') || q.url === '/index.html') { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); }
    else { r.writeHead(404); r.end(); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true });
  const errors = [], outside = [], csp = [];
  ctx.on('request', (rq) => { if (!rq.url().startsWith(url) && !rq.url().startsWith('data:') && !rq.url().startsWith('blob:')) outside.push(rq.url()); });
  await ctx.addInitScript(() => { document.addEventListener('securitypolicyviolation', (e) => { (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI); }); });
  const watch = (p) => { p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); }); };
  const page = await ctx.newPage(); watch(page);
  const shown = (p, id) => p.evaluate((i) => { const n = document.getElementById(i); return !!n && !n.hidden && n.offsetParent !== null; }, id);
  const stored = (p) => p.evaluate((k) => localStorage.getItem(k), KEY);
  try {
    // 1. Boots under the CSP with a returning player's save.
    await page.goto(url);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schema: 5, playerName: 'Avery', introDone: true, stars: 2, completedCaseIds: ['noah-asthma'], stepsDone: {}, settings: { sound: true, readAloud: false } })), KEY);
    await page.reload();
    await page.waitForSelector('#screen-hub:not([hidden])');
    // (the map is visible in the markup, so "the game ran" is the version tag the script fills in)
    check('The game starts under the _headers CSP and shows the hospital map', await shown(page, 'screen-hub') && (await page.textContent('#versionTag')).trim() !== '');
    check('The version tag says v1.6 or this build (v1.7-claude)', /^v1\.(6|7-claude)$/.test((await page.textContent('#versionTag')).trim()));
    check('The returning player\'s name is shown', /Avery/.test(await page.textContent('#heroTitle')));
    // 2. The 3D hospital still opens (three.js is the second inline script; its hash must match).
    await page.click('#btn-walk');
    await page.waitForFunction(() => { const s = document.getElementById('screen-walk'); return s && !s.hidden; }, null, { timeout: 30000 });
    check('The 3D hospital opens (three.js runs under the CSP)', await page.evaluate(() => typeof THREE === 'object' && !!document.querySelector('#screen-walk canvas')));
    await page.click('#btn-walk-map');
    await page.waitForSelector('#screen-hub:not([hidden])');
    // 3. Save file: download, then restore into an empty browser.
    await page.click('#btn-sources');
    await page.waitForSelector('#screen-sources:not([hidden])');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#btn-download-save')]);
    const file = fs.readFileSync(await dl.path(), 'utf8'), packet = JSON.parse(file);
    check('"Download game save" gives a Little Doctors save file', packet.app === 'little-doctors' && packet.format === 1 && packet.state.playerName === 'Avery' && packet.state.stars === 2 && /little-doctors-save-\d{4}-\d\d-\d\d\.json/.test(dl.suggestedFilename()), dl.suggestedFilename());
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('#screen-hub:not([hidden]), #screen-case:not([hidden])');
    await page.evaluate(() => document.getElementById('btn-sources').click());
    await page.waitForSelector('#screen-sources:not([hidden])');
    const before = await stored(page);
    await page.setInputFiles('#restore-save-file', { name: 'junk.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"little-doctors","format":1,"state":{"schema":5,"extra":1}}') });
    await page.waitForFunction(() => /Could not read/.test(document.getElementById('save-transfer-status').textContent));
    check('A file that is not a valid save is refused and nothing changes', (await stored(page)) === before && await page.evaluate(() => document.getElementById('save-restore-preview').hidden));
    await page.setInputFiles('#restore-save-file', { name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(file) });
    await page.waitForSelector('#save-restore-preview:not([hidden])');
    check('A valid file is checked first: its summary shows and Cancel has focus', /Avery/.test(await page.textContent('#save-restore-summary')) && await page.evaluate(() => document.activeElement && document.activeElement.id === 'btn-cancel-restore') && (await stored(page)) === before);
    await page.click('#btn-restore-save');
    await page.waitForSelector('#screen-hub:not([hidden])');
    const restored = JSON.parse(await stored(page));
    check('"Replace with this save" restores the file and returns to the map', restored.playerName === 'Avery' && restored.stars === 2 && restored.completedCaseIds.includes('noah-asthma') && /restored/.test(await page.textContent('#heroText')));
    // 4. A save file from the repo's v1.1.2 (tests/fixtures/legacy-save.json) restores too.
    await page.evaluate(() => document.getElementById('btn-sources').click());
    await page.setInputFiles('#restore-save-file', { name: 'legacy-save.json', mimeType: 'application/json', buffer: fixture });
    await page.waitForSelector('#save-restore-preview:not([hidden])');
    await page.click('#btn-restore-save');
    await page.waitForSelector('#screen-hub:not([hidden])');
    check('A v1.1.2 save file restores in v1.6', JSON.parse(await stored(page)).playerName === 'QA Legacy Restore' && /QA Legacy Restore/.test(await page.textContent('#heroTitle')));
    // 5. Another tab changed the save: this tab does not overwrite it and says why.
    const other = JSON.stringify({ schema: 5, playerName: 'Other tab', introDone: true, stars: 9 });
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, other]);
    await page.click('#btn-sound');
    check('A save changed in another tab is not overwritten', (await stored(page)) === other);
    check('The grown-ups\' note explains it and offers "Try saving again"', await shown(page, 'saveNote') && await shown(page, 'saveConflictNote') && await shown(page, 'btn-retry-save'));
    await page.reload();
    await page.waitForSelector('#screen-hub:not([hidden])');
    await page.click('#btn-sound');
    check('After a reload this tab carries on from the other tab\'s progress and saves again', JSON.parse(await stored(page)).playerName === 'Other tab' && !(await shown(page, 'saveNote')));
    // 6. v1.6: a compare step's pictures are described, and "Bigger picture" opens and closes under the CSP.
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ schema: 5, playerName: 'Avery', introDone: true, activeVisit: { caseId: 'milo-arm', step: 4 } })), KEY);
    await page.reload();
    await page.click('#btn-resume');
    await page.waitForSelector('#stepHost .zoombtn');
    check('The compare pictures carry hidden descriptions', (await page.locator('#stepHost .xraywrap .picdesc').count()) === 2 && /radius has a jagged break/.test(await page.locator('#stepHost .xraywrap .picdesc').nth(1).textContent()));
    await page.click('#stepHost .zoombtn');
    await page.waitForSelector('.zoomov');
    const z = await page.evaluate(() => [...document.querySelectorAll('.zoomov svg')].map((s) => s.getBoundingClientRect().width));
    await page.keyboard.press('Escape');
    check('"Bigger picture" shows both pictures sized by the script, and Escape closes it', z.length === 2 && z.every((w) => w > 100) && await page.evaluate(() => !document.querySelector('.zoomov') && document.activeElement.classList.contains('zoombtn')), z.join(','));
    // 7. Nothing left the page, nothing was blocked, no errors.
    check('No requests to other sites (no Google Fonts)', outside.length === 0, outside.join(', '));
    const blocked = csp.concat(await page.evaluate(() => window.__csp || []));
    check('No Content-Security-Policy violations', blocked.length === 0, blocked.join(' | '));
    check('No page errors', errors.length === 0, errors.join(' | '));
    console.log(checks + ' v1.6 browser checks passed (Chromium, served with the _headers CSP). Real devices and Safari are separate.');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error('FAIL  ' + e.message); process.exit(1); });
