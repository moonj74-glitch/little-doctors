'use strict';
// Browser checks for the v22 build (LD NESv33): every lesson ending suggests what to do next (GPT, LD NESv28: "a child always
// knows what to do next"), the ending is read aloud with that suggestion, and Kofi's hello comes only on a genuinely new game.
// Headless Chromium via Playwright, the exact _headers CSP, fixed seed and 60 fps clock, a stand-in voice that records what
// would be spoken. Real clicks on the buttons being judged. Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v22-next.js         (needs Playwright with its Chromium; exit 2 if it is missing)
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
const KEY = 'littleDoctors.cartoonDemo.v1';
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(demoSave, ctx0) {
    const ctx = ctx0 || await browser.newContext({ viewport: { width: 1000, height: 720 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(([main, demo]) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (demo && !localStorage.getItem('seeded')) { localStorage.setItem('littleDoctors.cartoonDemo.v1', demo); localStorage.setItem('seeded', '1'); }
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
      const log = []; window.__voice = { log };   // a stand-in voice: records what would be spoken, finishes at once
      function U(t) { this.text = t; } window.SpeechSynthesisUtterance = U;
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u) { log.push(u.text); setTimeout(() => { if (u.onend) u.onend(); }, 0); }, cancel() {}, getVoices() { return []; } } });
    }, [MAIN, demoSave || null]);
    await page.goto(base + '?seed=3', { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  const said = (p) => p.evaluate(() => window.__voice.log.join(' | '));
  async function playCase(p) {                       // as in the v17-v21 tests: Help, then the glowing control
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
  const nextBtn = (p) => p.textContent('#lesson .lsn-next').catch(() => null);
  try {
    // ================= a lesson ending suggests the next lesson in the same department =================
    let p = await open(JSON.stringify({ firstDone: true, welcomed: true, readAloud: true, lessons: { 'cardio-2': '2026-11-14' } }));
    await H(p, 'travel', ['cardio']); await pump(p, 3);
    const sc = (await H(p, 'interactAt', ['cardio']).then((a) => a.concat([])))[0] || (await H(p, 'interactAt', ['ecg']))[0];
    await H(p, 'teleport', [sc.x, sc.z + (sc.z < 0 ? 0.3 : 0.1)]); await pump(p, 3); await p.keyboard.press('Space'); await pump(p, 2);
    const rows = await p.$$eval('#card .chrow', (r) => r.map((e) => e.className.replace('chrow ', '') + ':' + e.textContent.replace(/\s+/g, ' ').slice(0, 60)));
    check('A department\'s lesson list shows three different states: done, "Try this next", and not yet (Cardiology after Zoe)', rows.length === 4 && /^next:Lesson 1/.test(rows[0]) && /Try this next/.test(rows[0]) && /^done:Lesson 2/.test(rows[1]) && /^todo:Lesson 3/.test(rows[2]) && /^todo:Lesson 4/.test(rows[3]), rows.join(' | '));
    await p.keyboard.press('Escape'); await pump(p, 2);
    await H(p, 'travel', ['optic']); await pump(p, 3);
    await H(p, 'lessonOpen', ['optic-1']); await pump(p, 2);
    check('Optometry Lesson 1 plays to its ending', (await playCase(p)) === 'done');
    check('The ending offers "Start Lesson 2: Pupils and light (Sofia)" (GPT, LD NESv34: say where it goes)', /Start Lesson 2: Pupils and light \(Sofia\)/.test(await nextBtn(p) || ''), await nextBtn(p));
    check('...and reads it out: "Next, you could try Pupils and light (Sofia)."', /Lesson complete! .*Next, you could try Pupils and light \(Sofia\)\./.test(await said(p)), (await said(p)).slice(-200));
    check('The "Back to the hospital" and "Play it again" buttons are still there', !!(await p.$('#lesson .lsn-done')) && !!(await p.$('#lesson .lsn-again')));
    await p.click('#lesson .lsn-next'); await pump(p, 2);
    let st = await H(p, 'lesson');
    check('A click on it goes straight into that lesson', st && st.id === 'optic-2', JSON.stringify(st && { id: st.id, type: st.type }));
    check('optic-2 plays to its ending', (await playCase(p)) === 'done');
    check('...which offers Lesson 3, Jada\'s pinkeye', /Start Lesson 3: Jada.s pinkeye/.test(await nextBtn(p) || ''), await nextBtn(p));
    await p.click('#lesson .lsn-next'); await pump(p, 2);
    check('optic-3 plays to its ending', (await playCase(p)) === 'done');
    // ================= ...then another department on the same floor =================
    check('With the department finished, the ending offers the next department on this floor (Ear, Nose & Throat)', /Visit Ear, Nose & Throat/.test(await nextBtn(p) || ''), await nextBtn(p));
    check('...read out as "Next, you could visit Ear, Nose & Throat."', /Next, you could visit Ear, Nose & Throat\./.test(await said(p)));
    await p.click('#lesson .lsn-next'); await pump(p, 4);
    const ts = await H(p, 'talkState');
    check('A click on it closes the lesson and the yellow arrow shows the way there', !(await H(p, 'lesson')) && ts.guide && /Ear, Nose/.test(ts.guide.label), JSON.stringify(ts.guide));
    // replay wording
    await H(p, 'lessonOpen', ['optic-1']); await pump(p, 2); await p.evaluate(() => { window.__voice.log.length = 0; });
    check('Replaying a lesson plays to its ending', (await playCase(p)) === 'done');
    check('A replayed lesson is read out as "Lesson replayed!", not "Lesson complete!"', /Lesson replayed!/.test(await said(p)) && !/Lesson complete!/.test(await said(p)), (await said(p)).slice(-160));
    await p.context().close();

    // ================= the very last lesson =================
    const allBut = {}; LESSONS.filter((l) => l.id !== 'endo-3').forEach((l) => { allBut[l.id] = '2026-11-15'; });
    p = await open(JSON.stringify({ firstDone: true, welcomed: true, readAloud: true, lessons: allBut }));
    await H(p, 'lessonOpen', ['endo-3']); await pump(p, 2);
    check('The last unfinished lesson plays to its ending', (await playCase(p)) === 'done');
    check('Its ending says every lesson is finished, with no Next button', /You have finished every lesson in the hospital!/.test(await p.textContent('#lesson .lsn-host')) && !(await p.$('#lesson .lsn-next')));
    check('...and the voice says so too', /You have finished every lesson in the hospital!/.test(await said(p)));
    check('40 of 40 lessons (v25)', (await H(p, 'lessonCount')) === 40);
    await p.context().close();

    // ================= GPT (LD NESv34): the whole first journey by touch on a phone =================
    // Kofi -> Zoe -> her lesson in the room -> its ending -> Next, with taps (iPhone 13 emulation in Chromium, not Safari)
    const phx = await browser.newContext(Object.assign({}, pw.devices['iPhone 13']));
    p = await open(null, phx);
    check('Phone: a new player is greeted by Kofi', (await H(p, 'talkState')).with === 'Nurse Kofi');
    await p.tap('#talk .talkopt[data-i="0"]'); await p.waitForTimeout(600); await pump(p, 4);
    let kk = await H(p, 'kofi');
    check('Phone: a tap on "Yes please, walk with me!" starts his walk', kk.state === 'lead', JSON.stringify(kk));
    for (let i = 0; i < 400 && kk.state === 'lead'; i++) { await H(p, 'teleport', [kk.x + 0.4, kk.z + 1.1]); await H(p, 'lifeAdvance', [0.2]); kk = await H(p, 'kofi'); }
    check('Phone: walking after him, you reach Cardiology together', kk.state === 'arrive', JSON.stringify(kk));
    const gz = (await H(p, 'talkState')).guide; await H(p, 'teleport', [gz.x, gz.z]); await pump(p, 10);
    check('Phone: by Zoe\'s bed the action button says "Meet Zoe"', /Meet Zoe/.test(await p.textContent('#prompt')), await p.textContent('#prompt'));
    await p.tap('#prompt'); await pump(p, 90);
    check('Phone: a tap opens Zoe\'s lesson in the room', ((await H(p, 'lesson')) || {}).id === 'cardio-2' && (await H(p, 'stage')).on);
    await p.tap('#lesson .lsn-go', { force: true }); await pump(p, 90);
    await p.tap('#lesson .stg-spot[aria-label="wrist"]', { force: true }); await pump(p, 20);
    check('Phone: a finger on Zoe\'s wrist finds her pulse', (await H(p, 'stage')).spots.some((x) => x.label === 'wrist' && x.done));
    check('Phone: Zoe\'s lesson plays to its ending', (await playCase(p)) === 'done');
    const zn = await nextBtn(p);
    check('Phone: the ending offers "Start Lesson 1: The heart\'s electric signals (ECG)" beside "Back to the hospital"', /Start Lesson 1: The heart's electric signals \(ECG\)/.test(zn || '') && !!(await p.$('#lesson .lsn-done')), zn);
    await p.tap('#lesson .lsn-next'); await pump(p, 6);
    check('Phone: a tap on it opens the ECG activity (and only on that tap)', !(await H(p, 'lesson')) && /ECG/.test(await p.textContent('#card').catch(() => '')), (await p.textContent('#card').catch(() => '')).slice(0, 80));
    await phx.close();

    // ================= Kofi's hello: once, on a genuinely new game =================
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 720 } });
    p = await open(null, ctx);
    check('A brand-new player is greeted by Kofi', (await H(p, 'talkState')).with === 'Nurse Kofi');
    let sv = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
    check('The save remembers it (welcomed: true, an optional added field)', sv.welcomed === true, JSON.stringify(sv));
    await p.close();
    p = await open(null, ctx);                       // the same browser, reloaded: the game is not new any more
    const t2 = await H(p, 'talkState');
    check('After a reload, before meeting Zoe, Kofi does not greet again (the arrow and hint still show the way)', !t2.with && t2.guide && t2.guide.label === 'Zoe', JSON.stringify(t2));
    await H(p, 'teleport', [4.6, 7.6]); await pump(p, 4); await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    check('...and his chat still offers "Walk me to Zoe"', (await H(p, 'talkState')).opts[0] === 'Walk me to Zoe');
    const bk = await H(p, 'backupText'), bc = await H(p, 'backupCheck', [bk]);
    check('A backup keeps "welcomed" (so a restored player is not greeted again)', bc.ok === true && bc.keys.includes('welcomed'), JSON.stringify(bc).slice(0, 200));
    check('The original game\'s save is untouched', (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    await ctx.close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v22 checks');
  process.exit(failed ? 1 : 0);
})();
