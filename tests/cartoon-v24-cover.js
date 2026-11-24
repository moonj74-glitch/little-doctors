'use strict';
// Browser checks for v24 slice 1: the "cover every spot" steps whose picture is the patient (Lucy's sunscreen, Tess's
// washing) are played on the patient in the room, with the step's own zones, words and order. Kenji's EEG step keeps its
// head picture in the sheet. Headless Chromium via Playwright, the exact _headers CSP, fixed seed and 60 fps clock.
// Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v24-cover.js        (needs Playwright with its Chromium; exit 2 if it is missing)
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
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const byCase = (c) => LESSONS.find((l) => l.case === c).id;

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
  // plays the open lesson as a stuck child would (Help, then the glowing control) until a step of type `stop` (or the end)
  async function playTo(p, stop) {
    for (let k = 0; k < 400; k++) {
      const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === stop) return stop; if (st.type === 'feedback') return 'done';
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
  const apart = (sp) => { for (let a = 0; a < sp.length; a++) for (let b = a + 1; b < sp.length; b++) if (Math.hypot(sp[a].x - sp[b].x, sp[a].y - sp[b].y) < 44) return false; return true; };
  const onScreen = (sp, vw) => sp.every((a) => a.x > 16 && a.x < vw.width - 16 && a.y > 16 && a.y < vw.height - 16);
  const zonesOf = (c) => { const src = html.toString('utf8'), i = src.indexOf('id:"' + c + '"'), j = src.indexOf('type:"coverage"', i), z = src.indexOf('zones:[', j);
    return [...src.slice(z, src.indexOf(']', z)).matchAll(/label:"([^"]+)"/g)].map((m) => m[1]); };
  const doneOf = (c) => { const src = html.toString('utf8'), j = src.indexOf('type:"coverage"', src.indexOf('id:"' + c + '"')); return /doneText:"([^"]+)"/.exec(src.slice(j))[1]; };
  try {
    const lucy = byCase('lucy-sun'), tess = byCase('tess-growing'), kenji = byCase('kenji-eeg');
    check('The three cover-every-spot lessons are found (Lucy, Tess, Kenji)', !!lucy && !!tess && !!kenji, [lucy, tess, kenji].join(' '));
    let p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: { 'cardio-2': '2026-11-14' } }));
    const vw = p.viewportSize();
    for (const [id, c, name] of [[lucy, 'lucy-sun', 'Lucy'], [tess, 'tess-growing', 'Tess']]) {
      const want = zonesOf(c);
      await H(p, 'lessonOpen', [id]); await pump(p, 60);
      const r = await playTo(p, 'coverage'); await pump(p, 40);
      let st = await H(p, 'stage');
      check(name + ': the cover step is reached in the room', r === 'coverage' && st.on && st.kind === 'close', r + ' ' + st.kind);
      check(name + ': its spots are on ' + name + ' (the step\'s own zones, in order), not a picture in the sheet',
        JSON.stringify(st.spots.map((a) => a.label)) === JSON.stringify(want) && (await p.$$('#lesson .coverwrap')).length === 0, st.spots.map((a) => a.label).join(', '));
      check(name + ': every spot on screen and at least 44 px apart', onScreen(st.spots, vw) && apart(st.spots), st.spots.map((a) => a.label + '@' + a.x + ',' + a.y).join(' '));
      check(name + ': the sheet says "Tap each spot on ' + name + '" and shows one dot per spot', (await p.textContent('#lesson .stepcard')).includes('Tap each spot on ' + name + '.') && (await p.$$('#lesson .stopdots span')).length === want.length);
      // Help points at the first spot not done; a real click on it marks it, with the zone's own words
      await p.click('#lesson .helpbtn', { force: true }); await pump(p, 4);
      st = await H(p, 'stage');
      check(name + ': Help makes the first spot glow and names it', st.spots[0].hint && (await p.textContent('#lesson .stepmsg')).includes(want[0]));
      const order = want.map((_, i) => i).reverse();   // any order works
      const msgs = [];
      for (const i of order) { await p.click('#lesson .stg-spot[aria-label="' + want[i] + '"]', { force: true }); await pump(p, 6); msgs.push(await p.textContent('#lesson .stepmsg')); }
      st = await H(p, 'stage');
      check(name + ': tapping every spot (in any order) marks each one done', st.spots.every((a) => a.done), st.spots.filter((a) => !a.done).map((a) => a.label).join(', '));
      check(name + ': the last tap finishes the step with the step\'s own closing words, and Next appears',
        (await p.isVisible('#lesson .nextbtn')) && msgs[msgs.length - 1].includes(doneOf(c)) && (await p.$$('#lesson .stopdots span.seen')).length === want.length);
      if (c === 'tess-growing') {
        const L = st.spots.find((a) => a.label === 'left armpit'), R = st.spots.find((a) => a.label === 'right armpit');
        check('Tess: the left armpit is on her own left and the right armpit on her own right', L && R && L.lx > 0.03 && R.lx < -0.03, JSON.stringify([L, R]));
      }
      const end = await playTo(p, 'never');
      check(name + ': the lesson plays on to its ending', end === 'done');
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 4);
      check(name + ': the room is put back afterwards', !(await H(p, 'stage')).on);
    }
    // Kenji's EEG step has its own head picture: it stays in the sheet, and still plays
    await H(p, 'lessonOpen', [kenji]); await pump(p, 60);
    const rk = await playTo(p, 'coverage'); await pump(p, 30);
    check('Kenji: the EEG sensor step stays as its picture in the sheet (no spots on him)', rk === 'coverage' && (await H(p, 'stage')).spots.length === 0 && (await p.$$('#lesson .coverwrap .zone')).length === 6);
    check('Kenji: the lesson still plays to its ending', (await playTo(p, 'never')) === 'done');
    await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 4);
    check('The three lessons each count once', (await H(p, 'lessonCount')) === 4, String(await H(p, 'lessonCount')));
    await p.context().close();

    // ================= on a phone =================
    p = await open(devices['iPhone 13'], JSON.stringify({ firstDone: true, welcomed: true }));
    await H(p, 'lessonOpen', [lucy]); await pump(p, 60);
    const rp = await playTo(p, 'coverage'); await pump(p, 60);
    let st = await H(p, 'stage'); const pv = p.viewportSize();
    check('Phone: Lucy\'s sunscreen spots are on her, on screen and a finger\'s width apart', rp === 'coverage' && st.spots.length === 7 && onScreen(st.spots, pv) && apart(st.spots), st.spots.map((a) => a.label + '@' + a.x + ',' + a.y).join(' '));
    for (const a of st.spots) { await p.tap('#lesson .stg-spot[aria-label="' + a.label + '"]', { force: true }); await pump(p, 6); }
    st = await H(p, 'stage');
    check('Phone: a finger on each spot covers them all and Next appears', st.spots.every((a) => a.done) && (await p.isVisible('#lesson .nextbtn')));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v24 cover checks');
  process.exit(failed ? 1 : 0);
})();
