'use strict';
// Browser checks for v24 slice 3: the finale. When every lesson is done, the last lesson's ending offers "See your
// certificate", which shows the original game's own ending (index.html renderCelebration: the thank-you, every patient
// cared for, the Riverbend Hospital Team Certificate signed by Nurse Kofi & Dr. Ada), with the 12 badges. The sticker wall
// keeps it. Nothing new is saved. Headless Chromium via Playwright, the exact _headers CSP, fixed seed and 60 fps clock.
//   node tests/cartoon-v24-finale.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(html.toString('utf8'))[1]);
const ORIGINAL = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
// the original game's own ending words (checked to be in index.html below)
const WORDS = ["Every patient at Riverbend Kids\\' Hospital has been cared for. They all came to say thanks!", 'Riverbend Hospital Team Certificate', 'Signed, Nurse Kofi & Dr. Ada', 'You can visit any room to practise again.'];
const SHOWN = WORDS.map((w) => w.replace("\\'", "'"));
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const done = (ids) => Object.fromEntries(ids.map((id) => [id, '2026-11-20']));
const ALL = LESSONS.map((l) => l.id), LAST = LESSONS.find((l) => l.case === 'priya-knee').id;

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
  const cardText = (p) => p.evaluate(() => { const o = document.querySelector('#overlay'); return o && o.style.display === 'flex' ? document.querySelector('#card').textContent : ''; });
  try {
    check('The finale\'s words are the original game\'s own (found in index.html)', WORDS.every((w) => ORIGINAL.includes(w)), WORDS.filter((w) => !ORIGINAL.includes(w)).join(' | '));
    // one lesson left: finishing it brings the finale
    let p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, name: 'Avery', lessons: done(ALL.filter((id) => id !== LAST)) }));
    check('35 of 36 done: the sticker wall has no certificate yet', await p.evaluate(() => { __NES_DEMO__.wall('stickers'); return !document.querySelector('#wlCert'); }));
    await p.evaluate(() => __NES_DEMO__.closeOverlay()); await pump(p, 2);
    await H(p, 'lessonOpen', [LAST]); await pump(p, 40);
    check('The last lesson plays to its ending', (await playToEnd(p)) === 'done');
    const fb = await p.evaluate(() => document.querySelector('#lesson .lsn-fb').textContent);
    check('Its ending says every lesson is finished and offers "See your certificate" (no "Visit ..." button)',
      fb.includes('You have finished every lesson in the hospital!') && (await p.isVisible('#lesson .lsn-cert')) && !(await p.$('#lesson .lsn-next')), fb.slice(0, 160));
    await p.click('#lesson .lsn-cert', { force: true }); await pump(p, 4);
    let t = await cardText(p);
    check('The lesson closes and the finale opens: "Thank you, Avery!"', !(await H(p, 'lesson')) && t.includes('Thank you, Avery!'), t.slice(0, 80));
    check('It has the original ending\'s words, the certificate and its signature', SHOWN.every((w) => t.includes(w)), SHOWN.filter((w) => !t.includes(w)).join(' | '));
    check('The certificate says Avery finished all 36 lessons', t.includes('Avery finished all 36 lessons at Riverbend Kids\' Hospital.'));
    const nb = await p.evaluate(() => document.querySelector('#card .certificate').textContent);
    check('The certificate lists all 12 department badges', ['Heart & Blood Specialist', 'Smile Specialist', 'Growth Specialist', 'Germ Defense Specialist'].every((b) => nb.includes(b)) && (nb.match(/Specialist/g) || []).length === 12, nb.slice(0, 120));
    const thanks = await p.evaluate(() => { const e = document.querySelector('#card .finale p[aria-hidden]'); return e ? e.textContent.trim().split(/\s+/) : []; });
    check('Every patient who drew a picture is there to say thanks, once each, without the crayon (32)', thanks.length === 32 && thanks.every((x) => !x.includes('\u{1F58D}')), thanks.slice(0, 4).join(' '));
    check('Nothing new is saved for the finale', Object.keys(JSON.parse(await p.evaluate((k) => localStorage.getItem(k), KEY))).every((k) => !/finale|cert/i.test(k)));
    await p.click('#fnClose', { force: true }); await pump(p, 2);
    check('"Back to the hospital" closes it', (await cardText(p)) === '');
    // the sticker wall keeps it
    await p.evaluate(() => __NES_DEMO__.wall('stickers')); await pump(p, 2);
    check('Afterwards the sticker wall has "My certificate"', await p.isVisible('#wlCert'));
    await p.click('#wlCert', { force: true }); await pump(p, 2);
    check('...which opens the certificate again', (await cardText(p)).includes('Riverbend Hospital Team Certificate'));
    await p.context().close();

    // a player with no name gets the original's own fallback; on a phone it fits
    p = await open(devices['iPhone 13'], JSON.stringify({ firstDone: true, welcomed: true, lessons: done(ALL) }));
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')); delete s.name; localStorage.setItem('littleDoctors.cartoonDemo.v1', JSON.stringify(s)); __NES_DEMO__.finale(); }); await pump(p, 2);
    t = await cardText(p);
    check('No name: "Thank you, Our new team member!" (the original\'s own words)', t.includes('Thank you, Our new team member!') && ORIGINAL.includes('"Our new team member"'));
    const fit = await p.evaluate(() => { const c = document.querySelector('#card'), r = c.getBoundingClientRect(), cert = c.querySelector('.certificate').getBoundingClientRect();
      c.scrollTop = c.scrollHeight; const b = document.querySelector('#fnClose').getBoundingClientRect();
      return { w: innerWidth, h: innerHeight, card: [r.left, r.right], cert: [cert.left, cert.right], btn: [b.top, b.bottom], wide: c.scrollWidth > c.clientWidth + 1 }; });
    check('Phone: the certificate fits the screen\'s width and the close button can be reached', fit.card[0] >= 0 && fit.card[1] <= fit.w && fit.cert[1] <= fit.card[1] && !fit.wide && fit.btn[1] <= fit.h, JSON.stringify(fit));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v24 finale checks');
  process.exit(failed ? 1 : 0);
})();
