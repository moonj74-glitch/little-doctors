'use strict';
// Browser checks for the v23 build (LD NESv37): every case lesson is played inside its department's room (as Zoe's has been
// since v18): the patient on the room's bed, the department's own doctor beside it, examine spots on the patient's body.
// Plus the "Lessons in the room" setting (off = every lesson in the panel). Headless Chromium via Playwright, the exact
// _headers CSP, fixed seed and 60 fps clock. Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v23-rooms.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(html.toString('utf8'))[1]);
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
const SIDED = { 'lower right side of the belly': 'right', 'upper right side of the chest': 'right', 'lower left side of the chest': 'left' };
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(ctxOpts, demoSave) {
    const ctx = await browser.newContext(ctxOpts || { viewport: { width: 1000, height: 720 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(([main, demo]) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (demo && !sessionStorage.getItem('seeded')) { localStorage.setItem('littleDoctors.cartoonDemo.v1', demo); sessionStorage.setItem('seeded', '1'); }
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
    }, [MAIN, demoSave || null]);
    await page.goto(base + '?seed=3', { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  // plays the open lesson as a stuck child would (Help, then the glowing control), noting the spots of each examine step
  async function playCase(p, seen) {
    for (let k = 0; k < 400; k++) {
      const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === 'feedback') return 'done';
      if (st.type === 'examine' && seen && !seen[st.i]) { await pump(p, 30); seen[st.i] = (await H(p, 'stage')).spots; }
      const did = await p.evaluate(() => { const box = document.querySelector('#lesson');
        const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
        const clk = (e) => { if (e.click) e.click(); else e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
        const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
        let e = first('.lsn-go') || first('.nextbtn') || first('.actionbtn'); if (e) { clk(e); return 'next'; }
        const hints = () => [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'));
        let h = hints(); if (h.length) { clk(h[0]); return 'hint'; }
        const hb = first('.helpbtn'); if (hb) { clk(hb); h = hints(); if (h.length) { clk(h[0]); return 'help'; } return 'wait'; }
        return 'wait'; });
      await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250);
    }
    return 'stuck';
  }
  // v23: are the doctor by the bed and the player's own doctor in the picture? (screen x of each, at standing chest height)
  async function inView(p) { const st = await H(p, 'stage'), me = await H(p, 'pos'), w = p.viewportSize().width;
    const d = st.docAt ? await H(p, 'screenOf', [st.docAt.x, 1.0, st.docAt.z]) : null, m = await H(p, 'screenOf', [me.x, 1.0, me.z]);
    return { doc: !!d && d.x > 0 && d.x < w, me: m.x > 0 && m.x < w, txt: 'doctor x=' + (d ? Math.round(d.x) : 'none') + ', you x=' + Math.round(m.x) + ' of ' + w }; }
  try {
    const cases = LESSONS.filter((l) => l.case);
    check('36 case lessons to play in their rooms (v25)', cases.length === 36);
    let p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: { 'cardio-2': '2026-11-14' } }));
    const vw = p.viewportSize();
    const notStaged = [], noDoc = [], outOfView = [], notDone = [], badSpots = [], wrongSide = [], panelSpots = [], notBack = [];
    for (const l of cases) {
      await H(p, 'lessonOpen', [l.id]); await pump(p, 90);
      const st0 = await H(p, 'stage');
      if (!st0.on || !st0.visible) notStaged.push(l.id);
      if (l.dept !== 'cardio' && !st0.doc) noDoc.push(l.id);
      const iv = await inView(p); if (!iv.doc || !iv.me) outOfView.push(l.id + ' (' + iv.txt + ')');
      const seen = {}, r = await playCase(p, seen);
      if (r !== 'done') notDone.push(l.id + '(' + r + ')');
      for (const [i, sp] of Object.entries(seen)) {
        if (!sp.length) { panelSpots.push(l.id + '#' + i); continue; }
        const on = sp.every((a) => a.x > 16 && a.x < vw.width - 16 && a.y > 16 && a.y < vw.height - 16);
        let apart = true; for (let a = 0; a < sp.length; a++) for (let b = a + 1; b < sp.length; b++) if (Math.hypot(sp[a].x - sp[b].x, sp[a].y - sp[b].y) < 44) apart = false;
        if (!on || !apart) badSpots.push(l.id + '#' + i + ' ' + sp.map((a) => a.label + '@' + a.x + ',' + a.y).join(' '));
        sp.forEach((a) => { const want = SIDED[a.label]; if (want && !((want === 'right' && a.lx < -0.03) || (want === 'left' && a.lx > 0.03))) wrongSide.push(l.id + ' ' + a.label + ' lx=' + a.lx); });
      }
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 4);
      const st1 = await H(p, 'stage'); if (st1.on || st1.doc) notBack.push(l.id);
    }
    check('Every case lesson opens in its room: the patient on the bed', notStaged.length === 0, notStaged.join(' '));
    check('In every room but Cardiology the department\'s own doctor stands by the bed (Dr. Ada does in Cardiology)', noDoc.length === 0, noDoc.join(' '));
    check('The doctor by the bed and your own doctor are both in the picture (desktop)', outOfView.length === 0, outOfView.slice(0, 4).join(' | '));
    check('All 36 play to their ending in the room, with Help and the glowing spots alone', notDone.length === 0, notDone.join(' '));
    check('Every examine step\'s spots are on the patient: on screen and at least 44 px apart', badSpots.length === 0, badSpots.slice(0, 4).join(' | '));
    check('Every examine step is done on the patient (no spot set falls back to the picture)', panelSpots.length === 0, panelSpots.join(' '));
    check('"Right" and "left" spots are on the patient\'s own right and left (appendix lower right; pneumonia sides)', wrongSide.length === 0, wrongSide.join(' | '));
    check('After each lesson the room is put back: scene off, doctor back at work', notBack.length === 0, notBack.join(' '));
    check('All 36 case lessons count once (none twice)', (await H(p, 'lessonCount')) === 36, String(await H(p, 'lessonCount')));
    // a lesson opened over a room lesson, with no close in between, puts the first room back first (Vibe, LD NESv39)
    const ada0 = (await H(p, 'stage')).ada;
    await H(p, 'lessonOpen', ['cardio-2']); await pump(p, 30);
    await H(p, 'lessonOpen', ['derm-1']); await pump(p, 30);
    const mid = await H(p, 'stage');
    await p.click('#lesson .lsn-back', { force: true }).catch(() => {}); await pump(p, 4);
    const aft = await H(p, 'stage');
    check('A lesson opened over a room lesson: Dr. Ada goes back, only one doctor is held, and none after closing', mid.on && mid.kept === 1 && !aft.on && aft.kept === 0 && Math.hypot(aft.ada.x - ada0.x, aft.ada.z - ada0.z) < 0.3,
      JSON.stringify({ ada0, ada: aft.ada, kept: [mid.kept, aft.kept] }));
    await p.context().close();

    // ================= the setting =================
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true }));
    await p.click('#bSound', { force: true }).catch(() => {}); await pump(p, 2);
    check('Settings shows "Lessons in the room: on"', /Lessons in the room: on/.test(await p.textContent('#bRoom')));
    await p.click('#bRoom', { force: true }); await pump(p, 2);
    check('A click turns it off (and it is saved)', /Lessons in the room: off/.test(await p.textContent('#bRoom')) && (await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).roomLessons, KEY)) === false);
    await p.keyboard.press('Escape'); await pump(p, 2);
    await H(p, 'lessonOpen', ['ent-1']); await pump(p, 30);
    check('Off: a lesson opens in the panel, not in the room', (await H(p, 'lesson')).id === 'ent-1' && !(await H(p, 'stage')).on);
    check('Off: it still plays to the end', (await playCase(p)) === 'done');
    await p.click('#lesson .lsn-done', { force: true }); await pump(p, 4);
    const bc = await H(p, 'backupCheck', [await H(p, 'backupText')]);
    check('A backup keeps the setting', bc.ok === true && bc.keys.includes('roomLessons'), JSON.stringify(bc.keys));
    await p.context().close();

    // ================= on a phone =================
    p = await open(devices['iPhone 13'], JSON.stringify({ firstDone: true, welcomed: true }));
    await H(p, 'lessonOpen', ['gastro-3']); await pump(p, 90);
    await p.tap('#lesson .lsn-go', { force: true }); await pump(p, 90);
    let st = await H(p, 'stage'); const ls = await H(p, 'lesson');
    check('Phone: Raj\'s lesson is in the room and its first step has spots on him', st.on && ls.type === 'examine' && st.spots.length === 3, JSON.stringify(st.spots));
    const ivp = await inView(p);
    check('Phone: the doctor by the bed and your own doctor are both in the picture', ivp.doc && ivp.me, ivp.txt);
    const right = st.spots.find((a) => /lower right side/.test(a.label));
    if (right) await p.tap('#lesson .stg-spot[aria-label="' + right.label + '"]', { force: true }); await pump(p, 20);
    st = await H(p, 'stage');
    check('Phone: a finger on the lower right side of Raj\'s belly is the right spot', !!right && st.spots.some((a) => a.label === right.label && a.done));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v23 room checks');
  process.exit(failed ? 1 : 0);
})();
