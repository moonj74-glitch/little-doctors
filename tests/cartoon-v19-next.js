'use strict';
// Browser checks for LD NESv22 (the v19 build): people who stand in the way open up, read-aloud for cards and
// conversations (short pieces, music turned down while it reads), the Next chip, and the lesson header wording.
// Headless Chromium via Playwright, served with the exact _headers CSP, fixed seed and fixed 60 fps clock.
// Real input where it matters (clicks, taps, keys, a real file chooser, a real download). The __NES_DEMO__ hooks are used
// to read state and to stand the player somewhere. Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v19-next.js         (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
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
  // open the page with the fixed clock; `start` false leaves the start screen up
  async function open(q, ctxOpts, demoSave, start) {
    const ctx = await browser.newContext(Object.assign({ acceptDownloads: true }, ctxOpts || { viewport: { width: 1000, height: 720 } }));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(([main, demo]) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (demo && !sessionStorage.getItem('seeded')) { localStorage.setItem('littleDoctors.cartoonDemo.v1', demo); sessionStorage.setItem('seeded', '1'); }
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
    }, [MAIN, demoSave || null]);
    await page.goto(base + (q || ''), { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    if (start !== false) { await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20)); }
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  // The fixed clock lets the page ask for frames faster than the software renderer draws them; reading one pixel back waits
  // for the drawing to catch up, so a reload or a navigation is not held up by the backlog.
  const drain = (p) => p.evaluate(() => __NES_DEMO__.pixels(0, 0, 2, 2));
  const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
  const mainSave = (p) => p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'));
  async function hold(p, code, frames) { await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keydown', { code: c })), code); await pump(p, frames); await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keyup', { code: c })), code); }
  async function act(p, sel, how) {                 // a real click/tap once the element is on screen and enabled
    await p.waitForSelector(sel, { state: 'visible', timeout: 15000 });
    for (let k = 0; k < 50 && await p.$eval(sel, (e) => e.disabled); k++) await pump(p, 2);
    await (how === 'tap' ? p.tap(sel, { force: true }) : p.click(sel, { force: true })); await pump(p, 1);
  }
  const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
  // finishes the open case lesson as a stuck child would: Help, then the glowing control (the same helper the v17 test uses)
  async function playCase(p) {
    for (let k = 0; k < 300; k++) {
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
      await pump(p, 4); if (did === 'wait') await p.waitForTimeout(300);
    }
    return 'stuck';
  }
  // a stand-in voice: records what would be spoken; each piece "finishes" only when the test says so (or at once, if auto)
  const VOICE = () => {
    const log = [], cancels = { n: 0 }; let pending = null; window.__voice = { log, cancels, auto: true, finish() { const u = pending; pending = null; if (u && u.onend) u.onend(); } };
    function U(t) { this.text = t; } window.SpeechSynthesisUtterance = U;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u) { log.push(u.text); pending = u; if (window.__voice.auto) setTimeout(() => window.__voice.finish(), 0); }, cancel() { cancels.n++; pending = null; }, getVoices() { return []; } } });
  };
  const said = (p) => p.evaluate(() => window.__voice.log.slice());
  const forget = (p) => p.evaluate(() => { window.__voice.log.length = 0; });
  try {
    const DONE_ZOE = JSON.stringify({ firstDone: true, lessons: { 'cardio-2': '2026-11-14' }, audio: { music: false, sfx: false, mv: 0.45, sv: 0.7 } });

    // ================= 1. people who stand in the way =================
    let p = await open('?seed=3', null, null, false);
    let pe = await H(p, 'people');
    check('Other people (the crowd, the detailed characters and their outlines) are drawn with the open-up material; your doctor is not', pe.lite && pe.outline && pe.player === false, JSON.stringify(pe));
    check('On the start screen nobody opens up (the camera is looking at your doctor)', pe.open === 0);
    await p.uncheck('#sndOn'); await p.click('#bStart'); await pump(p, 20);
    check('In the hospital, people standing between the camera and your doctor open up', (await H(p, 'people')).open === 1);
    await H(p, 'teleport', [-6.1, -2.3]); await pump(p, 10);
    await p.keyboard.press('Space'); await pump(p, 90);
    const st = await H(p, 'stage');
    check('In Zoe\'s lesson in the room, nobody opens up (the scene is framed on purpose)', st.on && (await H(p, 'people')).open === 0, JSON.stringify((await H(p, 'people'))));
    await act(p, '#lesson .lsn-go'); await pump(p, 30);
    const head = await p.textContent('#lesson .lsn-title');
    check('The lesson header says "Step 1 of 5" without a stray "practice"', /Step 1 of 5/.test(head) && !/practice/i.test(head), head);
    await act(p, '#lesson .lsn-back'); await pump(p, 90);
    check('After the lesson the hallway camera is back and people open up again', !(await H(p, 'stage')).on && (await H(p, 'people')).open === 1);
    await p.context().close();

    // ================= 2. the Next chip =================
    p = await open('?seed=3');
    check('A brand-new player sees the first-patient chip and no Next chip', await shown(p, '#goal') && !(await shown(p, '#next')));
    await p.context().close();
    p = await open('?seed=3', null, DONE_ZOE);
    await pump(p, 70);
    let nx = await H(p, 'next');
    check('After the first patient there is a Next chip with something to do', nx.shown && !!nx.text && !(await shown(p, '#goal')), JSON.stringify(nx));
    check('With nobody waiting yet, it suggests the next lesson on this floor', nx.kind === 'lesson' && ['cardio', 'ortho', 'resp', 'dental'].includes(nx.dept), JSON.stringify(nx));
    await act(p, '#next'); await pump(p, 5);
    let g = await H(p, 'talkState');
    check('Tapping it shows the way: the yellow arrow points at that department', !!g.guide, JSON.stringify(g.guide));
    // a department's lesson card: the highlight is on the lesson not finished yet, so Enter starts that one, not a replay
    await H(p, 'teleport', [-4.5, -5.3]); await pump(p, 20); await H(p, 'interact'); await pump(p, 10);
    const foc = await p.evaluate(() => ({ id: document.activeElement.getAttribute('data-l'), text: document.activeElement.textContent }));
    check('In Cardiology\'s lesson card (Lesson 2 done) the highlight is on Lesson 1\'s Start, not on Play again', foc.id === 'cardio-1' && /Start|Continue/.test(foc.text), JSON.stringify(foc));
    await H(p, 'closeOverlay'); await pump(p, 3);
    // later in the day patients come in; the chip then sends you to someone who needs help
    await H(p, 'lifeAdvance', [240]); await pump(p, 70);
    nx = await H(p, 'next');
    check('Once a patient is waiting for help, the chip says "Help <name>" instead', nx.shown && nx.kind === 'task' && /^Help /.test(nx.text), JSON.stringify(nx));
    await act(p, '#next'); await pump(p, 5); g = await H(p, 'talkState');
    check('Tapping it points the arrow at that patient (or at the lift, if they are upstairs)', !!g.guide, JSON.stringify(g.guide));
    await p.context().close();
    // a phone held upright: the bar still fits with the chip
    const ph = await open('?seed=3', Object.assign({}, devices['iPhone 13']), DONE_ZOE);
    await pump(ph, 70);
    const bar = await ph.evaluate(() => { const g = document.getElementById('bSound').getBoundingClientRect(), n = document.getElementById('next').getBoundingClientRect(); return { gear: g.right <= innerWidth && g.left > innerWidth / 2, next: n.width > 40 && n.right <= g.left + 1 }; });
    check('On an upright phone the Next chip fits beside the settings button', bar.gear && bar.next, JSON.stringify(bar));
    // the directory on an upright phone: in every row the two buttons sit side by side, under the words, without covering them
    await act(ph, '#bDir', 'tap'); await pump(ph, 10);
    const rows = await ph.evaluate(() => [...document.querySelectorAll('#card .drow')].map((r) => { const g = r.querySelector('[data-g]'), t = r.querySelector('[data-t]'); if (!g) return { soon: true };
      const a = g.getBoundingClientRect(), b = t.getBoundingClientRect(), words = r.querySelector('div').getBoundingClientRect();
      return { side: Math.abs(a.top - b.top) < 2 && a.right <= b.left, under: a.top >= words.bottom - 1 && b.top >= words.bottom - 1, tall: a.height >= 44 && b.height >= 44, inside: b.right <= r.getBoundingClientRect().right + 1 }; }));
    check('Directory on an upright phone: in all 12 rows "Show the way" and "Take me there" sit side by side under the words, finger-sized', rows.length === 12 && rows.every((r) => r.soon || (r.side && r.under && r.tall && r.inside)), JSON.stringify(rows.filter((r) => !(r.soon || (r.side && r.under && r.tall && r.inside)))).slice(0, 300));
    await H(ph, 'closeOverlay'); await pump(ph, 3);
    await ph.setViewportSize({ width: 844, height: 390 }); await pump(ph, 70);
    const barL = await ph.evaluate(() => { const g = document.getElementById('bSound').getBoundingClientRect(), n = document.getElementById('next'), r = n.getBoundingClientRect(); return { gear: g.right <= innerWidth, next: r.width > 40 && r.right <= g.left + 1, whole: n.scrollWidth <= n.clientWidth + 1, text: n.textContent }; });
    check('Held sideways, the Next chip shows its whole label ("Next: ...") and the settings button stays on screen', barL.gear && barL.next && barL.whole && /Next/.test(barL.text), JSON.stringify(barL));
    await ph.context().close();

    // ================= 3. read-aloud: cards, conversations, short pieces, music =================
    p = await open('?seed=3', null, DONE_ZOE, false);
    await p.evaluate(VOICE); await p.reload(); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2);
    await p.uncheck('#sndOn'); await p.click('#bStart'); await pump(p, 20);
    await p.evaluate(VOICE).catch(() => {});
    const can = await H(p, 'speak');
    check('The stand-in voice is in place (the game sees a speaking device)', can.can === true, JSON.stringify(can));
    // the speaker button reads a card even with "Read to me" off
    await H(p, 'teleport', [2.25, 2.0]); await pump(p, 20); await H(p, 'interact'); await pump(p, 20);
    check('Read to me off: opening a card says nothing', (await said(p)).length === 0, JSON.stringify(await said(p)));
    const focusOk = await p.evaluate(() => !document.activeElement.classList.contains('cardsay'));
    check('A card has a speaker button, and the first button you land on is still the card\'s own', await shown(p, '#card .cardsay') && focusOk);
    await act(p, '#card .cardsay'); await pump(p, 2); await p.waitForTimeout(50);
    let w = await said(p);
    check('The speaker button reads the card (its heading and words) even with Read to me off', w.length > 0 && /sticker/i.test(w.join(' ')), JSON.stringify(w).slice(0, 200));
    await H(p, 'closeOverlay'); await pump(p, 2); await forget(p);
    // switch Read to me on (Settings)
    await act(p, '#bSound'); await act(p, '#bRead'); await act(p, '#setClose'); await pump(p, 2); await p.waitForTimeout(50); await forget(p);
    await H(p, 'teleport', [-2.25, 2.0]); await pump(p, 20); await H(p, 'interact'); await pump(p, 10); await p.waitForTimeout(50);
    w = await said(p);
    check('Read to me on: a card is read as it opens', w.length > 0 && /thank/i.test(w.join(' ')), JSON.stringify(w).slice(0, 200));
    check('Every piece spoken is short (180 characters at most)', w.every((x) => x.length <= 180), w.map((x) => x.length).join(','));
    const c0 = await p.evaluate(() => window.__voice.cancels.n);
    await H(p, 'closeOverlay'); await pump(p, 2);
    check('Closing the card stops the voice', (await p.evaluate(() => window.__voice.cancels.n)) > c0);
    // long words come in several pieces, in order, with nothing lost
    const long = 'Zoe has a fast heartbeat today. ' + 'She is a little nervous about the stethoscope, because it is cold and new to her. '.repeat(5) + 'Dr. Ada smiles.';
    const parts = await H(p, 'speakChunks', [long]);
    check('Long words are split into short pieces at the ends of sentences, with nothing lost', parts.length > 2 && parts.every((x) => x.length <= 180) && parts.join(' ').replace(/\s+/g, ' ') === long.replace(/\s+/g, ' ').trim(), parts.map((x) => x.length).join(','));
    // a conversation: the line, then what you can say; the music is turned down while the voice speaks
    await forget(p); await p.evaluate(() => { window.__voice.auto = false; });
    const kofi = (await H(p, 'whoCanTalk')).filter((c) => c.name === 'Nurse Kofi')[0];
    await H(p, 'teleport', [kofi.x, kofi.z - 1.0]); await pump(p, 10); await H(p, 'interact'); await pump(p, 10); await p.waitForTimeout(30);
    w = await said(p);
    check('A conversation is read: who says what, then "You can say: ..."', w.length > 0 && /Nurse Kofi says/.test(w[0]), JSON.stringify(w).slice(0, 200));
    let pp = await H(p, 'people');
    const audioOn = (await H(p, 'audio')).started;
    check('While the voice speaks, the music is turned down', pp.music === true || !audioOn, JSON.stringify({ ducked: pp.music, audioStarted: audioOn }));
    for (let i = 0; i < 12; i++) { await p.evaluate(() => window.__voice.finish()); await p.waitForTimeout(5); }
    w = await said(p);
    check('…and the rest of it follows piece by piece ("You can say")', /You can say/.test(w.join(' ')), JSON.stringify(w).slice(0, 300));
    check('When the voice has finished, the music comes back up', (await H(p, 'people')).music === false);
    check('The conversation has its own speaker button', await shown(p, '#talk .talksay'));
    // a voice that never says it has finished cannot keep the music down
    await p.evaluate(() => { document.querySelector('#talk .bye') && document.querySelector('#talk .bye').click(); }); await pump(p, 2);
    await H(p, 'teleport', [2.25, 2.0]); await pump(p, 20); await H(p, 'interact'); await pump(p, 4); await p.waitForTimeout(30);
    const busy = (await H(p, 'speak')).busy;
    await pump(p, 60 * 15);
    check('A voice that never reports "finished" lets go after 14 seconds (the music does not stay down)', busy === true && (await H(p, 'speak')).busy === false && (await H(p, 'people')).music === false);
    await H(p, 'closeOverlay'); await p.context().close();

    check('No Content-Security-Policy violations', csp.length === 0, csp.slice(0, 2).join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } catch (e) { failed++; console.log('FAIL  the test run itself stopped: ' + (e && e.stack || e)); }
  finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} v19 checks passed (Chromium, fixed seed and 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
