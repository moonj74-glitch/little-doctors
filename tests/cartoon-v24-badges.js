'use strict';
// Browser checks for v24 slice 2: department badges. Each of the 12 departments has the original game's own badge
// (index.html SPECIALTIES[].badge, word for word), earned the first time all its lessons are finished; the lesson's ending
// says so with the original's "New badge: ...!" line, and the sticker wall, the directory's sticker book and the lobby wall
// show them. No new save field: badges come from the finished lessons. Headless Chromium via Playwright, the exact
// _headers CSP, fixed seed and 60 fps clock. Not Safari, not a real phone.
//   node tests/cartoon-v24-badges.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const src = html.toString('utf8');
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(src)[1]);
const DEPTS = JSON.parse(/var DEPTS = (\{.*\});/.exec(src)[1]);
const ORIG = {};
for (const m of fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/^\s+([a-z]+):\s*\{name:"[^"]+", sub:"[^"]+", icon:"[^"]+", badge:"([^"]+)"\}/gm)) ORIG[m[1]] = m[2];
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const done = (ids) => Object.fromEntries(ids.map((id) => [id, '2026-11-20']));
const of = (dept) => LESSONS.filter((l) => l.dept === dept).map((l) => l.id);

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
  async function playToEnd(p) {
    for (let k = 0; k < 400; k++) {
      const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === 'feedback') return 'done';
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
  try {
    check('Each of the 12 departments carries the original game\'s own badge name, word for word',
      Object.keys(DEPTS).length === 12 && Object.keys(DEPTS).every((k) => ORIG[k] && DEPTS[k].badge === ORIG[k]), JSON.stringify(Object.keys(DEPTS).map((k) => DEPTS[k].badge)));
    const [c1, c2, c3, c4] = of('cardio'), [o1, o2] = of('ortho');
    let p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: done([c1, c2, c3, o1]) }));
    check('No badges before a department is finished', (await H(p, 'badges')).length === 0);
    // v25: the fourth Cardiology lesson finishes the department
    await H(p, 'lessonOpen', [c4]); await pump(p, 40);
    check('Finishing Cardiology\'s last lesson plays to its ending', (await playToEnd(p)) === 'done');
    let t = await ending(p);
    check('The ending says "New badge: Heart & Blood Specialist!"', t.includes('New badge: ' + ORIG.cardio + '!'), t.slice(0, 200));
    check('...and the badge is earned', JSON.stringify(await H(p, 'badges')) === '["cardio"]');
    // replaying it does not award it again
    await p.click('#lesson .lsn-again', { force: true }); await pump(p, 10);
    await playToEnd(p); t = await ending(p);
    check('Replaying the lesson does not announce the badge again', /Lesson replayed!/.test(t) && !t.includes('New badge'), t.slice(0, 120));
    await p.click('#lesson .lsn-done', { force: true }); await pump(p, 4);
    // a lesson that does not finish its department: no badge line
    await H(p, 'lessonOpen', [o2]); await pump(p, 40); await playToEnd(p); t = await ending(p);
    check('A lesson that leaves its department unfinished has no badge line', t.includes('Lesson complete!') && !t.includes('New badge'));
    await p.click('#lesson .lsn-done', { force: true }); await pump(p, 4);
    // the sticker wall in the lobby
    await p.evaluate(() => __NES_DEMO__.wall('stickers')); await pump(p, 4);
    const card = await p.evaluate(() => { const c = document.querySelector('#card'); return { text: c.textContent, got: [...c.querySelectorAll('.badges .badge.got')].map((e) => e.textContent), n: c.querySelectorAll('.badges .badge').length }; });
    check('The sticker wall shows "1 of 12 badges" with all 12 badges listed', card.text.includes('1 of 12') && card.n === 12, card.n + ' ' + card.text.slice(0, 80));
    check('Only Cardiology\'s badge is gold, with its name and 4/4 (v25)', card.got.length === 1 && card.got[0].includes(ORIG.cardio) && card.got[0].includes('4/4'), JSON.stringify(card.got));
    await p.context().close();

    // a save with three whole departments: three badges, shown on the lobby wall too
    const three = [...of('ent'), ...of('derm'), ...of('endo')];
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, lessons: done(three) }));
    check('A save with three finished departments has their three badges (nothing new is saved)', JSON.stringify((await H(p, 'badges')).sort()) === '["derm","endo","ent"]' && !('badges' in JSON.parse(await p.evaluate((k) => localStorage.getItem(k), KEY))));
    const book = await p.evaluate(() => { __NES_DEMO__.wall('stickers'); const c = document.querySelector('#card'); return c.querySelectorAll('.badges .badge.got').length; });
    check('The sticker wall shows those three in gold', book === 3);
    await p.context().close();

    // on a phone: the badges fit the card
    p = await open(devices['iPhone 13'], JSON.stringify({ firstDone: true, welcomed: true, lessons: done(of('cardio')) }));
    const fit = await p.evaluate(() => { __NES_DEMO__.wall('stickers'); const c = document.querySelector('#card'), g = c.querySelector('.badges'); const r = g.getBoundingClientRect();
      return { w: innerWidth, l: r.left, r: r.right, over: [...g.children].some((b) => b.scrollWidth > b.clientWidth + 1) }; });
    check('Phone: the badges sit inside the screen, none cut off', fit.l >= 0 && fit.r <= fit.w && !fit.over, JSON.stringify(fit));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v24 badge checks');
  process.exit(failed ? 1 : 0);
})();
