'use strict';
// Browser checks for the Claude independent build (v1.7-claude): hands-on machines, Career Passport, the new 3D rooms,
// and that none of it changes patient visits or the v1.6 save. Headless Chromium (Playwright), served with the _headers CSP.
//   node tests/machines-v17.js        (exit 2 if Playwright is missing)
// Not Safari, not a real phone, not a real screen reader.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const KEY = 'littleDoctors.save.v3', EXPLORE = 'littleDoctors.explore.v1';
const IDS = ['monitor', 'pulseox', 'ecg', 'xray', 'ultrasound', 'mri', 'microscope', 'centrifuge', 'phoropter', 'aed'];
let checks = 0;
const check = (name, ok, extra) => { assert.ok(ok, name + (extra ? ' :: ' + extra : '')); checks++; console.log('PASS  ' + name); };
const SAVE = { schema: 5, playerName: 'Avery', introDone: true, stars: 0, completedCaseIds: [], stepsDone: {}, settings: { sound: false, readAloud: false } };

(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === '/' || q.url.startsWith('/?')) { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); }
    else { r.writeHead(404); r.end(); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  const errors = [], csp = [];
  async function fresh(opts, save) {
    const ctx = await browser.newContext(opts || {});
    await ctx.addInitScript(() => { window.__LD_TEST_HOOKS__ = {}; document.addEventListener('securitypolicyviolation', (e) => { (window.__csp = window.__csp || []).push(e.violatedDirective); }); });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.goto(url);
    await page.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(s)); }, [KEY, save || SAVE]);
    await page.reload();
    await page.waitForSelector('#screen-hub:not([hidden])');
    return { ctx, page };
  }
  const msg = (p) => p.textContent('#machineSim .simmsg');
  const stamped = (p) => p.evaluate(() => !document.querySelector('#machineSim .simstamp').hidden);
  const btn = (p, text) => p.locator('#screen-machine button', { hasText: text }).first();
  const open = async (p, id) => { await p.locator('#machineList button').nth(IDS.indexOf(id)).click(); await p.waitForSelector('#screen-machine:not([hidden])'); };
  const slide = (p, label, v) => p.evaluate(([l, val]) => {
    const lab = [...document.querySelectorAll('#screen-machine label')].find((x) => x.textContent.includes(l));
    const i = document.getElementById(lab.htmlFor); i.value = val; i.dispatchEvent(new Event('input', { bubbles: true }));
  }, [label, v]);

  // ---- every machine played through its real controls ----
  const PLAY = {
    async monitor(p) { for (const t of ['ran up', 'fever', 'asleep']) await btn(p, t).click(); },
    async pulseox(p) { await slide(p, 'Oxygen', 0); await slide(p, 'Oxygen', 100); await btn(p, 'Cold').click(); await btn(p, 'polish').click(); },
    async ecg(p) {
      // wrong place first: the right-arm sticker on the left arm is refused
      await btn(p, 'Sticker: Right arm').click(); await p.click('.ecgspot[aria-label*="left arm"]');
      check('ECG: a sticker in the wrong place is refused', /patient's right arm/.test(await msg(p)) && !(await p.evaluate(() => document.querySelector('.ecgspot.placed'))));
      for (const s of ['Right arm', 'Left arm', 'Right leg', 'Left leg', 'Chest']) { await btn(p, 'Sticker: ' + s).click(); await p.click('.ecgspot[aria-label*="' + s.toLowerCase().replace('chest', 'chest') + '"]'); }
      await btn(p, 'Record').click();
      for (const v of [15, 45, 70]) await slide(p, 'heartbeat', v);
    },
    async xray(p) {
      await btn(p, 'Chest').click(); await btn(p, 'Take the X-ray').click();
      check('X-ray: cannot expose before lining up the beam', /Not lined up/.test(await msg(p)));
      await slide(p, 'X-ray tube', 50); await btn(p, 'Take the X-ray').click();
      check('X-ray: cannot expose before stepping behind the screen', /behind the screen/.test(await msg(p)));
      await btn(p, 'Step behind').click(); await btn(p, 'Take the X-ray').click();
      for (const t of ['Bone', 'Soft parts', 'Air']) await btn(p, t).click();
    },
    async ultrasound(p) {
      await p.locator('#screen-machine [aria-label="Move the probe up"]').click();
      check('Ultrasound: no picture before gel', /gel/i.test(await msg(p)));
      await btn(p, 'Put on gel').click();
      const go = async (x, y) => p.evaluate(([X, Y]) => { const b = document.querySelector('.usbelly'), r = b.getBoundingClientRect();
        const ev = (t) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, clientX: r.left + (X + 0.21) / 1.43 * r.width, clientY: r.top + (Y + 0.13) / 1.33 * r.height }));
        ev('pointerdown'); ev('pointerup'); }, [x, y]);
      for (const o of [[0.3, 0.3], [0.4, 0.45], [0.2, 0.62], [0.5, 0.86]]) await go(o[0], o[1]);
    },
    async mri(p) {
      const rows = p.locator('.mrirow');
      // a metal item marked "fine to keep" is refused
      await rows.nth(0).locator('button', { hasText: 'Fine to keep' }).click();
      check('MRI: keeping metal on is refused', /metal/.test(await msg(p)) && !(await rows.nth(0).evaluate((r) => r.classList.contains('sorted'))));
      for (let i = 0; i < 8; i++) await rows.nth(i).locator('button', { hasText: i < 5 ? 'Take it off' : 'Fine to keep' }).click();
      await btn(p, 'start the scan').click();
      check('MRI: no scan without ear protection', /Earplugs|earplugs/.test(await msg(p)));
      await btn(p, 'earplugs').click(); await btn(p, 'start the scan').click();
      await p.waitForSelector('#screen-machine label:has-text("slices")', { timeout: 15000 });
      await slide(p, 'slices', 0); await slide(p, 'slices', 100);
    },
    async microscope(p) {
      await btn(p, 'Find a red').click();
      check('Microscope: cells cannot be identified at low power or out of focus', /40×|blurry/.test(await msg(p)));
      await btn(p, '40×').click(); await slide(p, 'Focus', 63);
      for (const t of ['Find a red', 'Find a white', 'Find a platelet']) await btn(p, t).click();
    },
    async centrifuge(p) {
      await btn(p, 'Blood tube').click(); await btn(p, 'Slot 1').click();
      await btn(p, 'Balance tube').click(); await btn(p, 'Slot 2').click();
      await btn(p, 'spin').click();
      check('Centrifuge: an unbalanced load does not spin', /Wobble/.test(await msg(p)) && !(await p.locator('#screen-machine button', { hasText: 'Top layer' }).count()));
      await p.waitForTimeout(1100);
      await btn(p, 'Slot 2').click(); await btn(p, 'Slot 4').click(); await btn(p, 'spin').click();
      await p.waitForSelector('#screen-machine button:has-text("Top layer")', { timeout: 10000 });
      for (const t of ['Top layer', 'Thin middle', 'Bottom layer']) await btn(p, t).click();
    },
    async phoropter(p) {
      await btn(p, '1 is clearer').click();
      check('Phoropter: choosing the blurrier lens does not count', /look through both again/i.test(await msg(p)));
      for (let i = 0; i < 5; i++) await btn(p, '2 is clearer').click();
      await btn(p, '1 is clearer').click();
    },
    async aed(p) {
      await btn(p, 'Grab the AED').click();
      check('AED: safety and help come before the AED', /safe/.test(await msg(p)));
      await btn(p, 'Check it').click(); await btn(p, 'Call the emergency').click(); await btn(p, 'Press ON').click();
      await btn(p, 'Pad 1').click(); await btn(p, 'Middle of the tummy').click();
      check('AED: a pad in the wrong place is refused', /upper right chest/.test(await msg(p)));
      await btn(p, 'Upper right chest').click(); await btn(p, 'Pad 2').click(); await btn(p, 'Left side').click();
      await btn(p, 'Keep a hand').click();
      check('AED: touching the patient during analysis is refused', /Do not touch/.test(await msg(p)));
      await btn(p, 'Stand clear').click(); await btn(p, 'shock button').click();
      for (let i = 0; i < 8; i++) { await btn(p, 'Push').click(); await p.waitForTimeout(540); }
    }
  };

  try {
    let { ctx, page } = await fresh();
    const before = await page.evaluate((k) => localStorage.getItem(k), KEY);
    check('Hub lists all 10 machines', (await page.locator('#machineList button').count()) === 10);
    check('Version tag is v1.7-claude', (await page.textContent('#versionTag')).trim() === 'v1.7-claude');
    for (const id of IDS) {
      await open(page, id);
      check(id + ': screen opens with its heading focused', await page.evaluate(() => document.activeElement && document.activeElement.tagName === 'H2'));
      check(id + ': not stamped before playing', !(await stamped(page)));
      await PLAY[id](page);
      await page.waitForFunction(() => !document.querySelector('#machineSim .simstamp').hidden, null, { timeout: 8000 });
      check(id + ': completing the activity stamps the Career Passport', await stamped(page));
      const ex = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), EXPLORE));
      check(id + ': stamp saved in the separate explore save', ex.machines[id] === true);
      check(id + ': every picture has a text description', await page.evaluate(() => [...document.querySelectorAll('#machineSim svg, #machineSim canvas')].every((n) => n.getAttribute('aria-label') || n.closest('[aria-hidden="true"]'))));
      await page.click('#btn-leave-machine');
      await page.waitForSelector('#screen-hub:not([hidden])');
    }
    check('All 10 machines show as explored on the hub', (await page.locator('#machineList .machinebtn.done').count()) === 10);
    check('The v1.6 save is byte-for-byte unchanged by machines (no stars, steps or visits)', (await page.evaluate((k) => localStorage.getItem(k), KEY)) === before);
    await page.click('#btn-passport');
    await page.waitForSelector('#screen-passport:not([hidden])');
    check('Career Passport: all 10 careers stamped after every machine', /10 of 10 careers stamped/.test(await page.textContent('#passportHost')));
    await page.evaluate(() => document.getElementById('btn-sources').click());
    await page.waitForSelector('#screen-sources:not([hidden])');
    check('Sources screen lists every machine with its checked pages', (await page.locator('#sourcesList .srccase', { hasText: 'Checked facts' }).count()) >= 47 && /Training defibrillator/.test(await page.textContent('#sourcesList')));
    check('Sources keep the existing age wording (about 7–12)', /children about 7–12/.test(await page.textContent('#sourcesIntro')));
    await ctx.close();

    // ---- a damaged explore save is ignored; visits stamp careers read-only from the main save ----
    ({ ctx, page } = await fresh(null, Object.assign({}, SAVE, { completedCaseIds: ['milo-arm'], stepsDone: { 'milo-arm': [0, 1, 2, 3, 4] } })));
    await page.evaluate((k) => localStorage.setItem(k, '{"machines":{"xray":"yes","nope":true,"__proto__":{"x":1}}'), EXPLORE);
    await page.reload(); await page.waitForSelector('#screen-hub:not([hidden])');
    check('A damaged explore save loads as nothing explored, without errors', (await page.locator('#machineList .machinebtn.done').count()) === 0);
    await page.click('#btn-passport'); await page.waitForSelector('#screen-passport:not([hidden])');
    const passText = await page.textContent('#passportHost');
    check('Career Passport stamps careers met on patient visits (from the existing save)', /Met on a patient visit/.test(passText));
    await ctx.close();

    // ---- a real patient visit, played through the case screens step by step ----
    ({ ctx, page } = await fresh());
    await page.locator('#rooms button, #rooms .room').filter({ hasText: 'Gastroenterology' }).first().click();
    await page.waitForSelector('#screen-room:not([hidden])');
    await page.locator('#roomPatients button', { hasText: 'Leo' }).first().click();
    await page.waitForSelector('#screen-case:not([hidden])');
    const dots = await page.locator('#stepdots > *').count();
    const seen = new Set();
    for (let guard = 0; guard < 200; guard++) {
      const done = await page.evaluate(() => !!document.querySelector('#stepHost .reward, #stepHost #btn-open-celebrate') || /feeling much better|better!/i.test(document.getElementById('stepHost').textContent) && !document.querySelector('#stepHost .stepcard'));
      if (done) break;
      const idx = await page.evaluate(() => [...document.querySelectorAll('#stepdots > *')].findIndex((d) => /current|now|active/.test(d.className)));
      seen.add(idx);
      const next = page.locator('#stepHost .nextbtn:visible').first();
      if (await next.count()) { await next.click(); continue; }
      // try the next untried spot / answer / journey stop, as a player would (a real click event on the element)
      const clicked = await page.evaluate(() => {
        const n = [...document.querySelectorAll('#stepHost .hotspot, #stepHost .choice, #stepHost .journeynode')].find((x) => x.offsetParent && !x.disabled && !x.dataset.tried);
        if (!n) return false; n.dataset.tried = '1'; n.click(); return true;
      });
      if (!clicked) break;
      await page.waitForTimeout(120);
    }
    const st = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), KEY));
    check('Browser play: Leo\'s visit completes through its real steps', st.completedCaseIds.includes('leo-tummy'), JSON.stringify(st.completedCaseIds));
    check('Browser play: every step of the visit was credited (none skipped)', JSON.stringify((st.stepsDone['leo-tummy'] || []).slice().sort()) === JSON.stringify([0, 1, 2, 3]) && dots === 5, JSON.stringify(st.stepsDone) + ' dots ' + dots);
    await ctx.close();

    // ---- the 3D hospital: new rooms, machines, and patients still first ----
    ({ ctx, page } = await fresh());
    await page.click('#btn-walk');
    await page.waitForFunction(() => window.__LD_TEST_HOOKS__.world && window.__LD_TEST_HOOKS__.world.info().running, null, { timeout: 60000 });
    const W = (f, a) => page.evaluate(([f, a]) => window.__LD_TEST_HOOKS__.world[f](a), [f, a]);
    const info = await W('info');
    check('3D: 16 rooms (12 wards, Skills Lab, play corner, Imaging, Engineering workshop)', info.rooms === 16, String(info.rooms));
    const ids = await W('ids');
    check('3D: every machine has a place in the hospital', IDS.every((id) => ids.includes('machine:' + id)));
    check('3D: Career Passport board and the new staff are there', ids.includes('passport') && ids.includes('staff:workshop') && ids.includes('staff:imaging'));
    const patients = ids.filter((i) => i.startsWith('patient:'));
    check('3D: all 36 patients are still there', patients.length === 36);
    let bad = [];
    for (const pid of patients) { await W('stand', pid); const t = await W('info'); if (t.target !== pid || !t.free) bad.push(pid + '→' + t.target); }
    check('3D: from each patient\'s spot, the patient (not a machine) is the target', bad.length === 0, bad.join(', '));
    bad = [];
    for (const id of IDS) { await W('stand', 'machine:' + id); const t = await W('info'); if (t.target !== 'machine:' + id || !t.free) bad.push(id + '→' + t.target); }
    check('3D: from each machine\'s spot, that machine is the target', bad.length === 0, bad.join(', '));
    await W('stand', 'machine:xray'); await page.waitForTimeout(150);
    await page.click('#walkUse');
    await page.waitForSelector('#screen-machine:not([hidden])');
    check('3D: using a machine opens its hands-on screen', /X-ray machine/.test(await page.textContent('#machineHead')));
    await page.click('#btn-leave-machine');
    await page.waitForFunction(() => window.__LD_TEST_HOOKS__.world.info().active);
    check('3D: leaving the machine returns to the walk at the same spot', (await W('info')).area === 'ortho');
    await W('stand', 'passport'); await page.waitForTimeout(150); await page.click('#walkUse');
    await page.waitForSelector('#screen-passport:not([hidden])');
    check('3D: the workshop board opens the Career Passport', true);
    await ctx.close();

    // ---- phone layout: no sideways scrolling on any machine screen ----
    ({ ctx, page } = await fresh({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }));
    const wide = [];
    for (const id of IDS) {
      await open(page, id);
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o > 1) wide.push(id + ':' + o);
      const small = await page.evaluate(() => [...document.querySelectorAll('#screen-machine button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 40).map((b) => b.textContent.trim()).slice(0, 3));
      if (small.length) wide.push(id + ' small buttons ' + small.join('|'));
      await page.click('#btn-leave-machine'); await page.waitForSelector('#screen-hub:not([hidden])');
    }
    check('Phone 360×740: machine screens fit the width and buttons are at least 40px tall', wide.length === 0, wide.join('; '));
    await ctx.close();

    check('No Content-Security-Policy violations', csp.length === 0, csp.join(' | '));
    check('No page errors', errors.length === 0, errors.join(' | '));
    console.log(checks + ' v1.7-claude browser checks passed (Chromium, served with the _headers CSP). Real devices, Safari and screen readers are separate.');
  } finally { await browser.close(); srv.close(); }
})().catch((e) => { console.error('FAIL ', e.message); process.exit(1); });
