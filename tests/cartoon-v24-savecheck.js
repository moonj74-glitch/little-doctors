'use strict';
// Browser checks for LD NESv45: a lesson's ending tells the truth about saving. If the save can't be written, it says so, offers
// "Retry saving" and claims nothing (no sticker, badge, certificate or next lesson); Retry works from the keyboard and keeps focus
// in the lesson; once saving works again, Retry saves and the ending claims what was earned. A save that can't be read is left
// as it is. Disposable synthetic saves only. Headless Chromium via Playwright, the exact _headers CSP, fixed seed and 60 fps clock.
//   node tests/cartoon-v24-savecheck.js        (needs Playwright with its Chromium; exit 2 if it is missing)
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
// the original game's own ending words (checked to be in index.html below)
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
  const blockSave = (p, on) => p.evaluate(([on, key]) => {      // the device refuses to save (like a full or locked storage)
    if (!window.__realSet) { window.__realSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (window.__blockSave && k === key) throw new DOMException('blocked for the test', 'QuotaExceededError'); return window.__realSet.call(this, k, v); }; }
    window.__blockSave = on; }, [on, KEY]);
  const ending = (p) => p.evaluate(() => { const b = document.querySelector('#lesson .lsn-fb'); if (!b) return null;
    const q = (s) => !!b.querySelector(s), a = document.activeElement;
    return { text: b.textContent, status: (b.querySelector('[role=status]') || {}).textContent || '', retry: q('.lsn-retry-save'), sticker: q('.lsn-sticker'),
      badge: q('.lsn-badge'), cert: q('.lsn-cert'), next: q('.lsn-next'), back: q('.lsn-done'), focus: a ? a.tagName + (b.contains(a) ? ' in ending' : ' outside') : 'none' }; });
  const stored = (p) => p.evaluate((k) => localStorage.getItem(k), KEY);
  const SAY = 'Your progress could not be saved. Retry saving before leaving this lesson.';
  try {
    // ---- the save is refused at the end of the hospital's last lesson ----
    const seed = JSON.stringify({ firstDone: true, welcomed: true, name: 'Avery', lessons: done(ALL.filter((id) => id !== LAST)) });
    let p = await open(null, seed);
    await H(p, 'lessonOpen', [LAST]); await pump(p, 40);
    await blockSave(p, true);
    check('The last lesson plays to its ending with saving blocked', (await playToEnd(p)) === 'done');
    let e = await ending(p);
    check('The ending says the progress could not be saved, as a status for screen readers', e.status === SAY, e.status);
    check('It offers "Retry saving" and still lets the player go back', e.retry && e.back);
    check('It claims nothing: no sticker, no badge, no certificate, no next lesson, no "finished every lesson"',
      !e.sticker && !e.badge && !e.cert && !e.next && !e.text.includes('You have finished every lesson'), JSON.stringify(e).slice(0, 200));
    check('The save really does not have the lesson', !JSON.parse(await stored(p)).lessons[LAST]);
    await p.focus('#lesson .lsn-retry-save'); await p.keyboard.press('Enter'); await pump(p, 4);
    e = await ending(p);
    check('Retry from the keyboard while saving is still blocked: the same honest message, nothing claimed', e.status === SAY && e.retry && !e.sticker && !e.badge && !e.cert);
    check('...and keyboard focus is recovered on the ending (not lost to the page)', e.focus === 'H3 in ending', e.focus);
    const cnt0 = { lessons: await H(p, 'lessonCount'), badges: (await H(p, 'badges')).length };
    await blockSave(p, false);
    await p.focus('#lesson .lsn-retry-save'); await p.keyboard.press('Enter'); await pump(p, 4);
    e = await ending(p);
    check('Once saving works, Retry saves the lesson', !!JSON.parse(await stored(p)).lessons[LAST]);
    check('...and the ending claims what was earned: sticker, the department badge, the certificate, "finished every lesson"',
      !e.retry && !e.status && e.sticker && e.badge && e.cert && e.text.includes('You have finished every lesson'), JSON.stringify(e).slice(0, 200));
    check('...with focus back on the ending\'s heading', e.focus === 'H3 in ending', e.focus);
    check('Credit is given exactly once: ' + ALL.length + ' of ' + ALL.length + ' lessons, 12 of 12 badges, "Hospital: ' + ALL.length + '/' + ALL.length + '" (after two failed tries)',
      cnt0.lessons === ALL.length - 1 && cnt0.badges === 11 && (await H(p, 'lessonCount')) === ALL.length && ((await H(p, 'badges')).length) === 12 && e.text.includes('Hospital: ' + ALL.length + '/' + ALL.length),
      JSON.stringify(cnt0) + ' then ' + (await H(p, 'lessonCount')));
    await p.context().close();

    // ---- a save that can't be read is not overwritten ----
    p = await open(null, seed);
    await H(p, 'lessonOpen', [LAST]); await pump(p, 40);
    // the save turns unreadable on the last step (earlier, the game's place-keeping replaces an unreadable save, as in v23/v24)
    for (let k = 0; k < 400; k++) { const st = await H(p, 'lesson'); if (!st || st.type === 'feedback' || st.i === st.of) break;
      const did = await p.evaluate(() => { const b = document.querySelector('#lesson'), vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
        const g = [...b.querySelectorAll('.lsn-go,.nextbtn,.actionbtn')].find(vis); if (g) { g.click(); return 'next'; }
        const h = [...b.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true'); if (h.length) { h[0].click(); return 'hint'; }
        const hb = [...b.querySelectorAll('.helpbtn')].find(vis); if (hb) hb.click(); return 'wait'; });
      await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250); }
    const lastStep = await H(p, 'lesson');
    const BAD = '{"lessons": {"half-written';
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, BAD]);
    check('With the save unreadable from the last step on, the lesson still plays to its ending', lastStep && lastStep.i === lastStep.of && (await playToEnd(p)) === 'done', JSON.stringify(lastStep));
    e = await ending(p);
    check('The ending says it could not save and claims nothing', e.status === SAY && e.retry && !e.sticker && !e.badge && !e.cert && !e.next);
    check('The unreadable save is left exactly as it was', (await stored(p)) === BAD);
    await p.context().close();

    // ---- the usual path is unchanged ----
    p = await open(null, JSON.stringify({ firstDone: true, welcomed: true, name: 'Avery' }));
    const one = LESSONS.find((l) => l.case === 'zoe-heart').id;
    await H(p, 'lessonOpen', [one]); await pump(p, 40);
    check('A normal lesson plays to its ending', (await playToEnd(p)) === 'done');
    e = await ending(p);
    check('Saving works: no message or Retry, the sticker and the next lesson are there', !e.status && !e.retry && e.sticker && e.next, JSON.stringify(e).slice(0, 200));
    check('...and the lesson is in the save', !!JSON.parse(await stored(p)).lessons[one]);
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (err) { check('test ran to the end', false, err.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' save-result checks');
  process.exit(failed ? 1 : 0);
})();
