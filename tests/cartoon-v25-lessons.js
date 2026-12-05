'use strict';
// Browser checks for v25 (LD NESv25): the last four cases of the original game become Lesson 4 in each ground-floor
// department (Dev, Milo, Ruby, Amara: 40 lessons), and the original game's Nurse and Doctor titles count the steps
// earned in lessons. Each new lesson plays in its room; Dev's fingertip and Milo's forearm get their own spots; Radiographer
// Jun stands by the bed for Milo's X-ray; the lesson ending says the steps earned; "My titles" is on the sticker wall and in
// the directory; the certificate carries the titles and "Also worked as". Headless Chromium via Playwright, the exact
// _headers CSP, fixed seed and 60 fps clock. Not Safari, not a real phone, not a real GPU.
// WRITTEN IN A CLOUD CONTAINER WITHOUT A BROWSER: NOT YET RUN. Run it on a computer with Playwright before trusting it.
//   node tests/cartoon-v25-lessons.js        (needs Playwright with its Chromium; exit 2 if it is missing)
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
const ORIGINAL = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const done = (ids) => Object.fromEntries(ids.map((id) => [id, '2026-11-20']));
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
      if (seen) { const g = await p.evaluate(() => [...document.querySelectorAll('.stg-name')].map((e) => e.textContent)); g.forEach((n) => { seen.guests = seen.guests || []; if (!seen.guests.includes(n)) seen.guests.push(n); }); }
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
  const ending = (p) => p.evaluate(() => { const e = document.querySelector('#lesson .lsn-fb'); return e ? e.textContent : ''; });
  const cardText = (p) => p.evaluate(() => { const o = document.querySelector('#overlay'); return o && o.style.display === 'flex' ? document.querySelector('#card').textContent : ''; });
  try {
    const NEW = LESSONS.filter((l) => l.n === 4);
    check('Four new lessons, one per ground-floor department, 40 in all', NEW.length === 4 && LESSONS.length === 40 && ['cardio', 'ortho', 'resp', 'dental'].every((d) => NEW.some((l) => l.dept === d)), NEW.map((l) => l.id).join(' '));

    // ================= each new lesson plays to its ending in its room =================
    let p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: {} }));
    const seen = {}, notStaged = [], notDone = [];
    for (const l of NEW) {
      await H(p, 'lessonOpen', [l.id]); await pump(p, 90);
      const st0 = await H(p, 'stage'); if (!st0.on || !st0.visible) notStaged.push(l.id);
      seen[l.id] = {};
      const r = await playCase(p, seen[l.id]); if (r !== 'done') notDone.push(l.id + ':' + r);
      if (l.id === 'cardio-4') seen.devEnd = await ending(p);
      await p.click('#lesson .lsn-done', { force: true }).catch(() => {}); await pump(p, 60);
    }
    check('Each new lesson is played in its department\'s room (patient on the bed)', notStaged.length === 0, notStaged.join(' '));
    check('Each new lesson plays to its ending with Help and the glowing controls alone', notDone.length === 0, notDone.join(' '));
    const spotsOf = (id) => Object.values(seen[id]).filter(Array.isArray).flat();
    const dev = spotsOf('cardio-4').find((s) => /finger/i.test(s.label)), milo = spotsOf('ortho-4').find((s) => /forearm/i.test(s.label));
    check('Dev\'s fingertip spot is on the patient, further out along the arm than any hand spot would be', !!dev && Math.abs(dev.lx) > 0.1, JSON.stringify(dev));
    check('Milo\'s forearm spot is on the patient, between the shoulder and the hand', !!milo && Math.abs(milo.lx) > 0.05 && (!dev || Math.abs(milo.lx) < Math.abs(dev.lx)), JSON.stringify(milo));
    check('Radiographer Jun stands by the bed during Milo\'s lesson', (seen['ortho-4'].guests || []).includes('Radiographer Jun'), JSON.stringify(seen['ortho-4'].guests));
    check('Dev\'s ending says the steps earned in the original game\'s words', /New (nurse|doctor) steps earned: \d+/.test(seen.devEnd || ''), (seen.devEnd || '').slice(0, 200));
    check('...and the stickers count out of 40', /\d+\/40/.test(seen.devEnd || ''));
    check('Four lessons done count once each', (await H(p, 'lessonCount')) === 4, String(await H(p, 'lessonCount')));
    const tl = await H(p, 'titles');
    check('The titles hook shows the steps the four lessons earned', tl.length === 2 && tl.every((t) => t.steps > 0), JSON.stringify(tl));

    // ================= "My titles" on the sticker wall and in the directory =================
    await H(p, 'wall', ['stickers']); await pump(p, 4);
    let t = await cardText(p);
    check('The sticker wall shows "My titles" with the nurse and doctor lines', t.includes('My titles') && /You as a nurse: /.test(t) && /You as a doctor: /.test(t), t.slice(0, 160));
    await p.keyboard.press('Escape'); await pump(p, 4);
    await p.click('#bDir', { force: true }); await pump(p, 4); t = await cardText(p);
    check('The directory shows "My titles" and "Lessons: 4/40"', t.includes('My titles') && /Lessons: 4\/40/.test(t), (t.match(/Lessons: \d+\/\d+/) || [''])[0]);
    await p.context().close();

    // ================= a new player starts at the first rung =================
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: {} }));
    await p.click('#bDir', { force: true }); await pump(p, 4); t = await cardText(p);
    check('A new player is a Student Nurse and a Medical Student, 0/40', t.includes('Student Nurse') && t.includes('Medical Student') && /Lessons: 0\/40/.test(t));
    check('The title names are the original game\'s own', ['Student Nurse', 'Medical Student'].every((w) => ORIGINAL.includes(w)));
    await p.context().close();

    // ================= the certificate carries the top titles and the team roles =================
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, name: 'Avery', lessons: done(LESSONS.map((l) => l.id)) }));
    await H(p, 'finale'); await pump(p, 4); t = await cardText(p);
    check('The certificate says Avery finished all 40 lessons', t.includes('Avery finished all 40 lessons'));
    check('...with the top titles, Lead Nurse and Lead Doctor', t.includes('Lead Nurse') && t.includes('Lead Doctor'));
    check('...and "Also worked as" the team roles', /Also worked as: /.test(t), (t.match(/Also worked as: [^S]*/) || [''])[0].slice(0, 160));
    await p.context().close();

    // ================= a v24 player who finished all 36 =================
    const OLD36 = LESSONS.filter((l) => l.n !== 4).map((l) => l.id);
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: done(OLD36) }));
    check('A v24 save with all 36 loads as 36 of 40, nothing lost', (await H(p, 'lessonCount')) === 36);
    check('...the eight upper-floor badges stay; the ground floor waits for Lesson 4', (await H(p, 'badges')).length === 8, JSON.stringify(await H(p, 'badges')));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v25 lesson checks');
  process.exit(failed ? 1 : 0);
})();
