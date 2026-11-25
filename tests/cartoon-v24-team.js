'use strict';
// Browser checks for v24: the original game's team members (Physio Maya, Audiologist Ravi, EEG technician Sol, Dietitian
// Omari, Lab scientist Bea) stand by the bed, with their name, for their own steps in a lesson played in its room, and are gone
// afterwards. Screenshots of each go to qa/cartoon-v24/team-<case>.png. Headless Chromium, the exact _headers CSP, fixed seed.
//   node tests/cartoon-v24-team.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(html.toString('utf8'))[1]);
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const byCase = (c) => LESSONS.find((l) => l.case === c).id;

const TEAM = process.env.TEAM_ONLY ? [[process.env.TEAM_ONLY]] : [['theo-muscles'], ['nia-hearing'], ['kenji-eeg'], ['hana-plate'], ['aisha-uti'], ['ella-blood'], ['kai-ankle'], ['ben-strep']];
const NAMES = { Physiotherapist: 'Physio Maya', Audiologist: 'Audiologist Ravi', 'EEG technician': 'EEG technician Sol', Dietitian: 'Dietitian Omari', 'Lab scientist': 'Lab scientist Bea' };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(demoSave) {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 720 } });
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
  // one move of a stuck child (Next, a glowing control, or Help)
  const move = (p) => p.evaluate(() => { const box = document.querySelector('#lesson');
    const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
    const clk = (e) => { if (e.click) e.click(); else e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
    let e = first('.lsn-go') || first('.nextbtn') || first('.actionbtn'); if (e) { clk(e); return 'next'; }
    const hints = () => [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'));
    let h = hints(); if (h.length) { clk(h[0]); return 'hint'; }
    const hb = first('.helpbtn'); if (hb) { clk(hb); h = hints(); if (h.length) { clk(h[0]); return 'help'; } return 'wait'; }
    return 'wait'; });
  async function playTo(p, stop) {
    for (let k = 0; k < 400; k++) { const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === stop) return stop; if (st.type === 'feedback') return 'done';
      const did = await move(p); await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250); }
    return 'stuck';
  }
  try {
    const ORIGINAL = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    check('The five names are the original game\'s own (its MENTORS table in index.html)', Object.keys(NAMES).every((r) => ORIGINAL.includes((/ /.test(r) ? '"' + r + '"' : r) + ':"' + NAMES[r] + '"')));
    const p = await open(JSON.stringify({ firstDone: true, welcomed: true }));
    const shotDir = path.join(root, 'qa', 'cartoon-v24'); fs.mkdirSync(shotDir, { recursive: true });
    const docIn = [], wrong = [], extra = [], noLabel = [], notDone = [], left = [], seen = new Set();
    for (const [c] of TEAM) {
      await H(p, 'lessonOpen', [byCase(c)]); await pump(p, 40);
      let shot = 0, end = 'stuck';
      for (let k = 0; k < 400; k++) {
        const ls = await H(p, 'lesson'); if (!ls) { end = 'closed'; break; } if (ls.type === 'feedback') { end = 'done'; break; }
        if (process.env.TEAM_TRACE) console.log('    ' + k + ' ' + ls.type + ' ' + ls.role + ' ' + ls.i);
        await pump(p, 3); const sg = await H(p, 'stage'), g = sg.guest, want = NAMES[ls.role] || null;
        if (want) { if (!g || g.name !== want) wrong.push(c + ' ' + ls.type + ': ' + want + ' vs ' + (g && g.name)); else { seen.add(want); const lr = await p.evaluate(() => { const e = document.querySelector('.stg-name'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight].map(Math.round); });
          if (!g.label || !lr || lr[0] < 0 || lr[1] < 0 || lr[2] > lr[4] || lr[3] > lr[5]) noLabel.push(c + ' ' + JSON.stringify(lr)); if (sg.docShown !== false) docIn.push(c + ' ' + ls.type); }
          if (g && shot++ === 0) { await pump(p, 40); await p.screenshot({ path: path.join(shotDir, 'team-' + c + '.png'), timeout: 90000 }).catch((e) => console.log('  (no screenshot for ' + c + ': ' + String(e).split(/\r?\n/)[0] + ')')); } }
        else if (ls.type !== 'intro' && (g || sg.docShown === false)) extra.push(c + ' ' + ls.type + ' (' + ls.role + '): ' + (g ? g.name : 'doctor missing'));
        const did = await move(p); await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250);
      }
      console.log('  ' + c + ': ' + end); if (end !== 'done') notDone.push(c + ' ' + end);
      if ((await H(p, 'stage')).guest) left.push(c + ' at the ending');
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 6);
      if ((await H(p, 'stage')).guest || (await p.$('.stg-name'))) left.push(c + ' after closing');
    }
    check('Each team member stands by the bed for their own step (all 9 steps in 8 lessons)', wrong.length === 0, wrong.join(' | '));
    check('All five team members appear: Physio Maya, Audiologist Ravi, EEG technician Sol, Dietitian Omari, Lab scientist Bea', seen.size === 5, [...seen].join(', '));
    check('Each one has their name over their head, fully on screen', noLabel.length === 0, noLabel.join(', '));
    check('The room\'s doctor steps out of the picture for that step (there is space by the bed for one grown-up)', docIn.length === 0, docIn.join(', '));
    check('For the doctor\'s and nurse\'s own steps the doctor is there and no team member is', extra.length === 0, extra.join(' | '));
    check('They are gone once the lesson closes (no figure, no name left behind)', left.length === 0, left.join(' | '));
    check('All eight lessons still play to their ending', notDone.length === 0, notDone.join(', '));
    check('No team member is in the hospital\'s people list (so nobody can walk into or chat with them)', !(await H(p, 'stage')).guest && (await p.evaluate(() => __NES_DEMO__.whoCanTalk ? __NES_DEMO__.whoCanTalk().every((w) => !/Physio Maya|Audiologist Ravi|technician Sol|Dietitian Omari|scientist Bea/.test(w.name)) : true)));
    // ---- the panel (room lessons off): no team member figure ----
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')); s.roomLessons = false; localStorage.setItem('littleDoctors.cartoonDemo.v1', JSON.stringify(s)); });
    await H(p, 'lessonOpen', [byCase('kai-ankle')]); await pump(p, 20);
    let panelGuest = false; for (let k = 0; k < 400; k++) { const ls = await H(p, 'lesson'); if (!ls || ls.type === 'feedback') break; if ((await H(p, 'stage')).guest) panelGuest = true; const did = await move(p); await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250); }
    check('Lessons in the room off: Kai\'s lesson plays in the panel with nobody added', !panelGuest && !(await H(p, 'stage')).on);
    await p.context().close();
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v24 team checks');
  process.exit(failed ? 1 : 0);
})();
