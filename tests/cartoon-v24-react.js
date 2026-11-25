'use strict';
// Browser checks for v24 slice 4: in a room lesson, the room answers the steps played in the sheet. A right answer makes the
// doctor nod and the patient happier; a "not yet" makes the doctor tilt her head. In the five procedures (Noah's spacer,
// Tomás's filling, Omar's stitches, Raj's operation, Isla's vaccine) the right tool appears beside the patient. Nothing in the
// lessons' words changes. Headless Chromium via Playwright, the exact _headers CSP, fixed seed and 60 fps clock.
//   node tests/cartoon-v24-react.js        (needs Playwright with its Chromium; exit 2 if it is missing)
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
const PROCS = [['noah-asthma', 'Noah'], ['tomas-cavity', 'Tomás'], ['omar-stitches', 'Omar'], ['raj-appendix', 'Raj'], ['isla-vaccine', 'Isla']];
const OTHERS = [['aisha-uti', 'lab'], ['hana-plate', 'sort'], ['kai-ankle', 'compare'], ['finn-reflex', 'stimulus']];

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
    const p = await open(JSON.stringify({ firstDone: true, welcomed: true }));
    // ---- the five procedures ----
    const noTool = [], wrongTool = [], noTilt = [], notDone = [], gone = [];
    for (const [c, name] of PROCS) {
      await H(p, 'lessonOpen', [byCase(c)]); await pump(p, 40);
      if ((await playTo(p, 'procedure')) !== 'procedure') { notDone.push(name + ' (no procedure step)'); continue; }
      await pump(p, 30);
      // a wrong tool first (when the first stage offers more than one): the doctor tilts her head, no tool appears
      const wrong = await p.evaluate(() => { const b = document.querySelector('#lesson .helpbtn'); b.click(); const items = [...document.querySelectorAll('#lesson .trayitem')];
        const w = items.find((x) => !x.classList.contains('hint')); return w ? w.getAttribute('data-tool') : null; });
      if (wrong) { await p.click('#lesson .trayitem[data-tool="' + wrong + '"]', { force: true }); await pump(p, 2);
        const st = await H(p, 'stage'); if (!(st.tilt > 0)) noTilt.push(name); if (st.tool) wrongTool.push(name + ' ' + st.tool); }
      // the right tools, stage by stage: each appears beside the patient
      for (let k = 0; k < 20; k++) {
        const ls = await H(p, 'lesson'); if (!ls || ls.type !== 'procedure') break;
        const right = await p.evaluate(() => { const hb = document.querySelector('#lesson .helpbtn'); if (hb && !hb.hidden) hb.click(); const h = document.querySelector('#lesson .trayitem.hint');
          return h ? { id: h.getAttribute('data-tool'), icon: h.querySelector('.ti').textContent } : null; });
        if (!right) break;
        await p.click('#lesson .trayitem[data-tool="' + right.id + '"]', { force: true }); await pump(p, 3);
        const st = await H(p, 'stage'); if (st.tool !== right.icon) noTool.push(name + ': ' + right.icon + ' vs ' + st.tool);
        if (await p.isVisible('#lesson .nextbtn')) break;
      }
      await p.click('#lesson .nextbtn', { force: true }).catch(() => {}); await pump(p, 6);
      if ((await H(p, 'stage')).tool && (await H(p, 'lesson')).type !== 'procedure') gone.push(name);
      if ((await playTo(p, 'never')) !== 'done') notDone.push(name);
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 4);
    }
    check('Procedures: every right tool appears beside the patient (Noah, Tomás, Omar, Raj, Isla)', noTool.length === 0, noTool.slice(0, 4).join(' | '));
    check('Procedures: a wrong tool does not appear, and the doctor tilts her head', wrongTool.length === 0 && noTilt.length === 0, 'shown: ' + wrongTool.join(',') + ' no tilt: ' + noTilt.join(','));
    check('Procedures: the tool is gone when the next step starts', gone.length === 0, gone.join(' '));
    check('Procedures: all five lessons still play to their ending', notDone.length === 0, notDone.join(' '));
    // ---- a lab, a sort, a compare and a reflex test: a right answer gets a nod and a happier patient ----
    for (const [c, type] of OTHERS) {
      await H(p, 'lessonOpen', [byCase(c)]); await pump(p, 40);
      const r = await playTo(p, type); await pump(p, 10);
      let nod = 0, bow = 0, mood0 = (await H(p, 'stage')).mood, moods = [];
      for (let k = 0; k < 40; k++) { const ls = await H(p, 'lesson'); if (!ls || ls.type !== type) break; const did = await move(p);
        for (let f = 0; f < 6; f++) { await pump(p, 1); const st = await H(p, 'stage'); nod = Math.max(nod, st.nod); bow = Math.max(bow, st.lean ? st.lean[0] : 0); if (f === 5) moods.push(st.mood); }
        if (did === 'next') break; if (did === 'wait') await p.waitForTimeout(150); }
      // none of these four is Cardiology, so this is the room's own (simpler) doctor: the nod is a small bow from the hips
      check(c + ' (' + type + ' step, in the room): a right answer makes the room\'s doctor nod (a visible bow)', r === type && nod > 0 && bow > 0.02, r + ' nod=' + nod + ' bow=' + bow.toFixed(3) + ' moods ' + mood0 + '>' + moods.slice(-1));
      check(c + ': the lesson still plays to its ending', (await playTo(p, 'never')) === 'done');
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 4);
    }
    // ---- the panel (room lessons off) is unchanged: nothing reacts and nothing breaks ----
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')); s.roomLessons = false; localStorage.setItem('littleDoctors.cartoonDemo.v1', JSON.stringify(s)); });
    await H(p, 'lessonOpen', [byCase('omar-stitches')]); await pump(p, 20);
    check('Lessons in the room off: Omar\'s lesson plays in the panel to its ending', !(await H(p, 'stage')).on && (await playTo(p, 'never')) === 'done' && !(await H(p, 'stage')).tool);
    await p.context().close();
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v24 reaction checks');
  process.exit(failed ? 1 : 0);
})();
