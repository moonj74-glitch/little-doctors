'use strict';
// Browser checks for LD NESv21 (the v18 build): the lesson played inside the room (cardio-2, "Listening to Zoe's heart"),
// the make-your-doctor start, the first-patient guide, tap-to-walk, see-through walls and the camera that stays put,
// the child's top bar and Settings, the reward walls, read-aloud and the backup file.
// Headless Chromium via Playwright, served with the exact _headers CSP, fixed seed and fixed 60 fps clock.
// Real input where it matters (clicks, taps, keys, a real file chooser, a real download). The __NES_DEMO__ hooks are used
// to read state and to stand the player somewhere. Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v18-rooms.js        (needs Playwright with its Chromium; exit 2 if it is missing)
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
    if (start !== false) { await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20)); await byMyself(page); }
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  async function byMyself(p) {                       // v20+: a new player is greeted by Nurse Kofi; answer "I'll find Zoe by myself"
    if ((await H(p, 'talkState')).with !== 'Nurse Kofi') return;
    await H(p, 'talkPick', [1]);                     // a chosen answer acts after 0.45 s (real time): wait for his reply, however busy the PC is
    for (let k = 0; k < 40 && (await H(p, 'talkState')).opts.length; k++) { await p.waitForTimeout(250); await pump(p, 2); }
    await bye(p);                                    // his reply stays up until Bye
  }
  async function bye(p) {                            // press Bye until the talk box has really closed (slow on a busy PC)
    for (let k = 0; k < 40 && (await H(p, 'talkState')).with; k++) {
      await p.evaluate(() => { const b = document.querySelector('#talk .bye'); if (b) b.click(); }); await pump(p, 4); if ((await H(p, 'talkState')).with) await p.waitForTimeout(250);
    }
  }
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
  try {
    // ================= 1. the start screen: make your doctor =================
    let p = await open('?seed=3', null, null, false);
    check('Before Start the hospital\'s buttons are out of the way and the make-your-doctor panel is up', !(await shown(p, '#topbar')) && await shown(p, '#start .panel') && (await p.$$('#skins .swatch')).length === 6 && (await p.$$('#hairs .swatch')).length === 5 && (await p.$$('#hairCols .swatch')).length === 6 && (await p.$$('#swatches .swatch')).length === 6);
    let q0 = await H(p, 'pos'); await hold(p, 'KeyW', 40); let q1 = await H(p, 'pos');
    check('Before Start the keys do not walk the doctor about behind the panel', Math.hypot(q1.x - q0.x, q1.z - q0.z) < 0.001);
    await p.click('#skins .swatch[data-v="#a86b45"]'); await p.click('#hairs .swatch[data-v="puffs"]'); await p.click('#hairCols .swatch[data-v="#1d1410"]'); await p.click('#swatches .swatch[data-v="#8e6fe0"]'); await pump(p, 3);
    let rw = await H(p, 'rewards');
    check('Each choice redraws the doctor at once (skin, hair, hair colour, scrubs)', rw.look.skin === '#a86b45' && rw.look.style === 'puffs' && rw.look.hair === '#1d1410' && rw.look.shirt === '#8e6fe0', JSON.stringify(rw.look));
    await p.fill('#pName', '  Maya <b>R</b> 9!! '); await p.focus('#pName'); await p.keyboard.type('c'); await pump(p, 2);
    check('Typing a name is just typing (the C key does not switch the camera, M does not open the map)', (await H(p, 'cam')).mode === 'high' && !(await shown(p, '#map')));
    await p.uncheck('#sndOn'); await p.click('#bStart'); await pump(p, 20);
    let s = await save(p);
    check('Start saves the doctor\'s look and a cleaned-up name (letters, digits, spaces; at most 14)', s.shirt === '#8e6fe0' && s.look && s.look.skin === '#a86b45' && s.look.style === 'puffs' && s.look.hair === '#1d1410' && /^[\p{L}\p{N} .'-]{1,14}$/u.test(s.name) && !/[<>]/.test(s.name), JSON.stringify(s.name));
    check('After Start the top bar is back and the start panel is gone', await shown(p, '#topbar') && !(await shown(p, '#start .panel')) && (await H(p, 'rewards')).started);

    // ================= 2. the first patient =================
    let ts = await H(p, 'talkState'), subs = ts.line || '';   // v20: the welcome by name is Nurse Kofi's, in the talk box
    check('A new player is sent to Zoe: a star chip in the top bar, a yellow arrow to her bed, a welcome by name', await shown(p, '#goal') && ts.guide && ts.guide.label === 'Zoe' && ts.guide.x < -5 && ts.guide.z < 0 && subs.includes(s.name) && /Zoe/.test(subs), subs);
    await byMyself(p);
    // ================= 3. tap (click) where you want to go =================
    await H(p, 'teleport', [-4.5, 3.2]); await H(p, 'setCam', ['high', 0, 1]); await pump(p, 30);
    const tgt = { x: -4.6, z: -3.6 }, sc = await H(p, 'screenOfGround', [tgt.x, tgt.z]);
    await p.mouse.click(sc.x, sc.y); await pump(p, 2);
    const wk = await H(p, 'walk');
    let crossed = null;
    for (let i = 0; i < 60 && await H(p, 'walk'); i++) { const a = await H(p, 'pos'); await pump(p, 6); const b = await H(p, 'pos'); if (a.z > 0 && b.z <= 0) crossed = b.x; }
    let q = await H(p, 'pos');
    check('A click on the floor in another room walks the doctor there, through the doorway', !!wk && Math.hypot(q.x - tgt.x, q.z - tgt.z) < 0.35 && crossed !== null && Math.abs(crossed + 4.5) < 0.62, 'ended ' + q.x.toFixed(2) + ',' + q.z.toFixed(2) + ' · crossed the wall line at x ' + (crossed === null ? 'never' : crossed.toFixed(2)));
    await H(p, 'teleport', [-4.5, 3.2]); await pump(p, 20);
    const sc2 = await H(p, 'screenOfGround', [-4.6, -3.6]); await p.mouse.click(sc2.x, sc2.y); await pump(p, 20); await hold(p, 'KeyD', 20);
    check('The keys take over from a tapped walk at once', (await H(p, 'walk')) === null);
    // a wall in the way: the click lands outside the building, so nothing happens and nobody walks into the wall
    await H(p, 'teleport', [-7.0, -7.0]); await H(p, 'setCam', ['high', 0, 1]); await pump(p, 30);
    const out = await H(p, 'screenOfGround', [-10.5, -6.0]); await p.mouse.click(out.x, out.y); await pump(p, 60); q = await H(p, 'pos');
    check('A click on the ground outside the building is ignored', (await H(p, 'walk')) === null && Math.hypot(q.x + 7, q.z + 7) < 0.05);

    // ================= 4. Meet Zoe: the lesson opens in the room =================
    const g = (await H(p, 'talkState')).guide || { x: -6.1, z: -2.3 };
    await H(p, 'teleport', [g.x, g.z]); await pump(p, 10);
    check('By Zoe\'s bed the big button offers "Meet Zoe"', (await H(p, 'nearUse')) === 'meet' && /Meet Zoe/.test(await p.textContent('#prompt')), await p.textContent('#prompt'));
    const lifeT0 = (await H(p, 'life')).t, ada0 = (await H(p, 'stage')).ada;
    await p.keyboard.press('Space'); await pump(p, 90);
    let ls = await H(p, 'lesson'), st = await H(p, 'stage');
    check('Space starts "Listening to Zoe\'s heart" as a scene in Cardiology: Zoe sits on the bed, Dr. Ada stands by her', ls && ls.id === 'cardio-2' && ls.type === 'intro' && st.on && st.visible && Math.hypot(st.zoe.x + 6.95, st.zoe.z + 1.6) < 0.05 && st.zoe.y > 0.15 && Math.hypot(st.ada.x - st.zoe.x, st.ada.z - st.zoe.z) < 1.6, JSON.stringify({ zoe: st.zoe, ada: st.ada }));
    check('Zoe looks worried and says her own words from the game in a speech bubble', st.mood === 'worried' && /cold metal thing/.test(st.bubble || ''), st.bubble);
    check('During the scene the walking controls are put away and the lesson is a sheet beside the picture', !(await shown(p, '#topbar')) && !(await shown(p, '#joy')) && !(await shown(p, '#prompt')) && await p.evaluate(() => { const c = document.querySelector('#lesson .lsn-card').getBoundingClientRect(); return c.width < innerWidth * 0.6 && c.right <= innerWidth + 1; }) && (st.offset.x > 50 || st.offset.y > 50), JSON.stringify(st.offset));
    await pump(p, 240);
    check('The hospital\'s day waits while you are with Zoe', (await H(p, 'life')).t === lifeT0);
    await act(p, '#lesson .lsn-go'); await pump(p, 90);
    st = await H(p, 'stage'); ls = await H(p, 'lesson');
    const vw = p.viewportSize(), sp = st.spots, on = (a) => a.x > 20 && a.x < vw.width - 20 && a.y > 20 && a.y < vw.height - 20, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) >= 44;
    check('Step 1 is done on Zoe herself: three spots (head, wrist, tummy) sit on her, on screen and apart', ls.type === 'examine' && sp.length === 3 && sp.map((x) => x.label).sort().join() === 'head,tummy,wrist' && sp.every(on) && far(sp[0], sp[1]) && far(sp[0], sp[2]) && far(sp[1], sp[2]) && st.kind === 'close', JSON.stringify(sp));
    await act(p, '#lesson .stg-spot[aria-label="tummy"]'); await pump(p, 10); st = await H(p, 'stage');
    check('A wrong spot: Zoe giggles (the game\'s lines), the sheet explains, and nothing is lost', !!st.bubble && !(await shown(p, '#lesson .nextbtn')) && /tummy/i.test(await p.textContent('#lesson .examine-msg')) && st.mood === 'worried', st.bubble);
    await act(p, '#lesson .helpbtn'); await pump(p, 4); st = await H(p, 'stage');
    check('Help makes the right spot glow on Zoe', st.spots.filter((x) => x.hint).map((x) => x.label).join() === 'wrist');
    await act(p, '#lesson .stg-spot[aria-label="wrist"]'); await pump(p, 20); st = await H(p, 'stage');
    check('The right spot: Zoe says the game\'s line, cheers up a little, and Next appears', /heartbeat/i.test(st.bubble || '') && st.mood === 'ok' && await shown(p, '#lesson .nextbtn') && st.spots.find((x) => x.label === 'wrist').done && await shown(p, '#lesson .stg-tool'), st.bubble);
    await act(p, '#lesson .nextbtn'); await pump(p, 60);
    await act(p, '#lesson .choice:nth-child(3)'); await pump(p, 6);
    const think = await p.evaluate(() => document.querySelector('#lesson .choice:nth-child(3)').classList.contains('think') && !document.querySelector('#lesson .nextbtn').offsetParent);
    await act(p, '#lesson .choice:nth-child(1)'); await pump(p, 10); st = await H(p, 'stage');
    check('Step 2 (your call): "Think again" explains and lets you try again; a good choice lets you go on and Zoe smiles', think && await shown(p, '#lesson .nextbtn') && st.mood === 'happy' && st.kind === 'group');
    // leave in the middle and come back: the lesson and the scene pick up at the same step
    await act(p, '#lesson .lsn-back'); const adaBack = (await H(p, 'stage')).ada; await pump(p, 90);
    st = await H(p, 'stage'); s = await save(p);
    check('Leaving in the middle puts the hospital back (Dr. Ada where she was, the day running again) and keeps your place', !st.on && (await H(p, 'lesson')) === null && Math.hypot(adaBack.x - ada0.x, adaBack.z - ada0.z) < 0.15 && s.lessonAt && s.lessonAt['cardio-2'] === 2 && await shown(p, '#topbar') && (await H(p, 'life')).t > lifeT0, JSON.stringify({ ada: adaBack, was: ada0, at: s.lessonAt }));
    q0 = await H(p, 'pos'); await hold(p, 'KeyD', 30); q1 = await H(p, 'pos');
    check('…and you can walk again', Math.hypot(q1.x - q0.x, q1.z - q0.z) > 0.5);
    await drain(p); await p.reload({ timeout: 120000 }); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2); await p.uncheck('#sndOn'); await p.click('#bStart'); await pump(p, 20);
    rw = await H(p, 'rewards');
    check('After closing and reopening the page, the doctor still looks the same and Zoe is still waiting', rw.look.skin === '#a86b45' && rw.look.style === 'puffs' && rw.goal && rw.name === s.name);
    await H(p, 'teleport', [-4.5, -5.2]); await pump(p, 6); await p.keyboard.press('Space'); await pump(p, 4);
    check('The Cardiology station offers to continue the lesson at step 2', /Continue \(step 2\)/.test(await p.textContent('#card')));
    await act(p, '#card [data-l="cardio-2"]'); await pump(p, 90); ls = await H(p, 'lesson'); st = await H(p, 'stage');
    check('Continue reopens the scene at step 2', ls && ls.i === 2 && ls.type === 'decision' && st.on && st.visible);
    // ================= 5. finish it =================
    const res = await playCase(p); await pump(p, 30);
    st = await H(p, 'stage'); s = await save(p); rw = await H(p, 'rewards');
    const fb = await p.textContent('#lesson .lsn-host');
    check('The lesson can be finished with Help and the glowing spots alone', res === 'done' && /Lesson complete/.test(fb), res);
    check('The ending happens in the room: Zoe is happy, wears her heart sticker and says her drawing\'s caption', st.mood === 'happy' && st.sticker && /wasn.t scary/.test(st.bubble || ''), st.bubble);
    check('The ending is short: what happened, the drawing and the sticker; the fact and the why wait under "Tell me more"', await p.evaluate(() => { const d = document.querySelector('#lesson details.more'); return !!d && !d.open && /Why it works/.test(d.textContent) && /Zoe's heart is healthy/.test(document.querySelector('#lesson .lsn-short').textContent); }) && await shown(p, '#lesson .lsn-done') && !(await shown(p, '#lesson .lsn-back')));
    check('It is saved: the lesson counts, the star chip shows 1, Zoe\'s drawing hangs above her bed, and the first-patient chip is gone', s.lessons && !!s.lessons['cardio-2'] && s.firstDone === true && rw.zoeArt && !rw.goal && /1/.test(await p.textContent('#stars')) && !(await shown(p, '#goal')), JSON.stringify(s.lessons));
    await act(p, '#lesson .lsn-done'); await pump(p, 120);
    st = await H(p, 'stage');
    check('Back in the hospital Zoe stays a moment to wave, then the bed is free again', !st.on && st.visible && st.k < 0.05);
    await pump(p, 600); st = await H(p, 'stage');
    check('…and she is gone a few seconds later', !st.visible);
    await H(p, 'teleport', [-2.25, 1.3]); await pump(p, 6);
    check('The thank-you wall in the lobby is somewhere you can walk up to', (await H(p, 'nearUse')) === 'thanks');
    await p.keyboard.press('Space'); await pump(p, 3);
    check('…and it shows Zoe\'s drawing with her words', /Thank-you drawings/.test(await p.textContent('#card')) && /wasn.t scary/.test(await p.textContent('#card')) && /Zoe/.test(await p.textContent('#card')));
    await act(p, '#wlClose'); await H(p, 'teleport', [2.25, 1.3]); await pump(p, 6); await p.keyboard.press('Space'); await pump(p, 3);
    check("The sticker wall shows 1 of 40 (v25: 40 lessons)", /1 of 40/.test(await p.textContent('#card')));
    await act(p, '#wlClose');
    // replay never counts twice; a replay from the station is staged too
    await H(p, 'teleport', [-4.5, -5.2]); await pump(p, 6); await p.keyboard.press('Space'); await pump(p, 4); await act(p, '#card [data-l="cardio-2"]'); await pump(p, 60);
    const res2 = await playCase(p); await pump(p, 10);
    check('Replaying it is staged again and never counts twice', res2 === 'done' && /Lesson replayed/.test(await p.textContent('#lesson .lsn-host')) && (await H(p, 'lessonCount')) === 1);
    await act(p, '#lesson .lsn-done'); await pump(p, 30);
    check('The original game\'s save was never touched', (await mainSave(p)) === MAIN);
    await p.context().close();

    // ================= 6. the same lesson for a real patient in the day's routine =================
    p = await open('?seed=3');
    let task = null;
    for (let i = 0; i < 150 && !task; i++) { await H(p, 'lifeAdvance', [20]); task = ((await H(p, 'life')).tasks || []).find((t) => t.kind === 'cardio-2' && !t.done) || null; }
    if (!task) check('Zoe arrives as a patient who needs help within 50 minutes of the day (seed 3)', false);
    else {
      await H(p, 'teleport', [-5.4, -1.4]); await pump(p, 6);
      const near = await H(p, 'nearUse'), h0 = (await H(p, 'life')).helped;
      await p.keyboard.press('Space'); await pump(p, 90);
      ls = await H(p, 'lesson'); st = await H(p, 'stage');
      const r3 = await playCase(p); await pump(p, 10);
      check('When Zoe comes in as a patient, helping her opens the same scene and finishing it counts as helping', /^task/.test(near) && ls && ls.id === 'cardio-2' && ls.task === 'Zoe' && st.on && r3 === 'done' && /says thank you/.test(await p.textContent('#lesson .lsn-host')) && (await H(p, 'life')).helped === h0 + 1, near + ' · helped ' + (await H(p, 'life')).helped);
      await act(p, '#lesson .lsn-done'); await pump(p, 60); st = await H(p, 'stage');
      check('…and the stand-in is put away at once, because the real Zoe is on the bed', !st.on && !st.visible);
    }
    // people from the game's cases look like they do in their lessons
    await p.context().close();

    // ================= 7. the camera and the walls =================
    p = await open('?seed=3');
    const jam = [];
    for (const k of ['cardio', 'ortho', 'resp', 'dental', 'neuro', 'gastro']) { await H(p, 'travel', [k]); await pump(p, 45); const f = await H(p, 'frame'); if (!(f.losHead && f.h > 0.1 && f.h < 0.3 && Math.abs(f.hx) < 0.5 && Math.abs(f.hy) < 0.5)) jam.push(k + ' h=' + f.h.toFixed(2)); }
    check('After "Take me there" the camera keeps its distance and the doctor is in view (it used to press against the doctor\'s head)', jam.length === 0, jam.join(', '));
    const hid = [];
    for (const [x, z] of [[0, 0.45], [-4.5, 0], [-7.45, -7.45], [-1.35, -4], [-7.45, 8.4], [13.55, 0.45], [35.5, 0], [53.55, 0.45]]) for (const a of [0, 2, 4, 6]) {
      const f = await p.evaluate(([x, z, yaw]) => { __NES_DEMO__.teleport(x, z); __NES_DEMO__.setCam('high', yaw, 1); __pump(45); return __NES_DEMO__.frame(); }, [x, z, a * Math.PI / 4]);
      if (!(f.losHead && f.losBody) || f.h < 0.13 || Math.abs(f.hx) > 0.4 || Math.abs(f.hy) > 0.4) hid.push(x + ',' + z + '@' + a * 45 + ' h=' + f.h.toFixed(2)); }
    check('Against walls, in doorways and in corners the doctor is seen whole, centred and at the usual size from every side (32 views)', hid.length === 0, hid.join(' · '));
    // walk (really walk, with the W key) from the lobby through the Cardiology doorway and watch the camera every frame
    const cs = await p.evaluate(() => { __NES_DEMO__.teleport(-4.5, 1.3); __NES_DEMO__.setCam('high', 0, 1); __pump(45);
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); let prev = __NES_DEMO__.camState(), worst = 0;
      for (let i = 0; i < 110; i++) { __pump(1); const c = __NES_DEMO__.camState(); worst = Math.max(worst, Math.hypot(c.x - prev.x, c.y - prev.y, c.z - prev.z)); prev = c; }
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); return { worst: worst, z: __NES_DEMO__.pos().z }; });
    check('Walking through a doorway never makes the camera jump (largest move in one frame while walking 4 m through it)', cs.z < -1.5 && cs.worst < 0.12, cs.worst.toFixed(3) + ' m; ended at z ' + cs.z.toFixed(2));
    await H(p, 'teleport', [0, 1.9]); await H(p, 'setCam', ['close', 0, 1]); await pump(p, 60);
    const bs = await H(p, 'screenOf', [-0.35, 2.08, 0.17]), px = await H(p, 'pixels', [bs.x - 40, bs.y - 14, 80, 28]);
    check('The lobby task board shows its writing (its frame used to cover it)', px.dark > px.n * 0.03 && px.colours >= 3, JSON.stringify(px));
    await H(p, 'setCam', ['high', 0, 1]);

    // ================= 8. the top bar and Settings =================
    const bar = await p.evaluate(() => [...document.querySelectorAll('#topbar > *')].filter((e) => e.getClientRects().length && !e.classList.contains('grow')).map((e) => e.id));
    check('The top bar is short: Go to, stars, patients helped, (first patient), settings', bar.length <= 5 && bar.includes('bDir') && bar.includes('bSound') && bar.includes('stars') && bar.includes('helped') && !bar.includes('bFps') && !bar.includes('bCam'), bar.join(' '));
    check('Camera, zoom, map and the frame counter are not on screen until Settings is opened', !(await shown(p, '#bCam')) && !(await shown(p, '#bRotL')) && !(await shown(p, '#bFps')) && !(await shown(p, '#bZoomIn')));
    await act(p, '#bSound'); await pump(p, 2);
    const y0 = (await H(p, 'cam')).yaw; await act(p, '#bRotL'); await act(p, '#bCam'); await act(p, '#bMap'); await pump(p, 4);
    check('In Settings they still work: turn, close-up view, little map', Math.abs((await H(p, 'cam')).yaw - y0) > 0.1 && (await H(p, 'cam')).mode === 'close' && await shown(p, '#map') && (await p.getAttribute('#bCam', 'aria-pressed')) === 'true');
    await act(p, '#bCam'); await act(p, '#bMap'); await act(p, '#setClose'); await pump(p, 2);
    check('Done closes Settings; the keyboard shortcuts still work (C, M)', !(await shown(p, '#soundPanel')) && await (async () => { await p.keyboard.press('KeyC'); await pump(p, 2); const m = (await H(p, 'cam')).mode; await p.keyboard.press('KeyC'); await pump(p, 2); return m === 'close'; })());

    // ================= 9. read-aloud =================
    let sk = await H(p, 'speak');
    check('This browser can read aloud, and it is off until asked for', sk.can && !sk.on);
    await H(p, 'teleport', [4.5, -5.2]); await pump(p, 6); await p.keyboard.press('Space'); await pump(p, 4); await act(p, '#card [data-l="ortho-2"]'); await pump(p, 10);
    const c0 = (await H(p, 'speak')).count;
    await act(p, '#lesson .lsn-go'); await pump(p, 6);
    check('With read-aloud off nothing is spoken on its own', (await H(p, 'speak')).count === c0);
    await act(p, '#lesson .say'); await pump(p, 2); sk = await H(p, 'speak');
    check('A speaker button beside the words reads that line, even with read-aloud off', sk.count === c0 + 1 && sk.last.length > 10, sk.last.slice(0, 60));
    await act(p, '#lesson .lsn-read'); await pump(p, 2);
    const c1 = (await H(p, 'speak')).count;
    // v23: ortho-2 is played in the room, so its spots are .stg-spot
    await p.evaluate(() => { const b = [...document.querySelectorAll('#lesson .hotspot, #lesson .stg-spot, #lesson .choice')][0]; if (b) b.click(); }); await pump(p, 4);
    sk = await H(p, 'speak'); s = await save(p);
    check('"Read to me" in the lesson switches it on, reads what happens next, and is remembered', sk.on && sk.count > c1 && s.readAloud === true && (await p.getAttribute('#lesson .lsn-read', 'aria-pressed')) === 'true');
    await act(p, '#lesson .lsn-read'); await act(p, '#lesson .lsn-back'); await pump(p, 4);
    check('…and off again', !(await H(p, 'speak')).on && (await save(p)).readAloud === false);
    await p.context().close();

    // ================= 10. a backup file =================
    const DONE = { shirt: '#ef5350', look: { skin: '#7a4a2e', hair: '#c8913c', style: 'curly' }, name: 'Sam', helped: 4, lessons: { 'cardio-2': '2026-11-01', 'ent-1': '2026-11-02', 'neuro-2': '2026-11-03' }, ecg: true, audio: { music: false, sfx: false, mv: 0.4, sv: 0.6 }, firstDone: true };
    p = await open('?seed=3', null, JSON.stringify(DONE));
    check('A save with progress loads (3 lessons + the ECG = 4 stars, 4 helped, own look, no first-patient chip)', (await H(p, 'lessonCount')) === 4 && (await H(p, 'life')).helped === 4 && (await H(p, 'rewards')).look.style === 'curly' && !(await shown(p, '#goal')));
    await act(p, '#bSound'); await p.click('#grownups summary'); await pump(p, 2);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click('#bBackup')]);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ld-backup-')), file = path.join(tmp, 'backup.json');
    await dl.saveAs(file);
    const bk = JSON.parse(fs.readFileSync(file, 'utf8'));
    check('"Save a backup file" downloads a file holding exactly this progress', /^little-doctors-3d-hospital-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && bk.app === 'little-doctors-3d-hospital' && bk.version === 1 && JSON.stringify(bk.save.lessons) === JSON.stringify(DONE.lessons) && bk.save.helped === 4 && bk.save.name === 'Sam', dl.suggestedFilename());
    await p.context().close();
    // restore it into a fresh profile
    p = await open('?seed=3');
    const before = JSON.stringify(await save(p));
    const bad = { 'not JSON': 'hello', 'another app': JSON.stringify({ app: 'something-else', version: 1, save: {} }), 'a newer version': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 2, save: {} }),
      'an unknown lesson': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { lessons: { 'cardio-9': '2026-11-01' } } }), 'a wrong type': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { helped: 'lots' } }),
      'markup in a field': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { shirt: '<img src=x onerror=alert(1)>' } }), 'the original game\'s backup': JSON.stringify({ format: 'little-doctors-save', schema: 5, save: { stars: 3 } }) };
    const kept = [];
    await act(p, '#bSound'); await p.click('#grownups summary'); await pump(p, 2);
    for (const [name, text] of Object.entries(bad)) {
      const f2 = path.join(tmp, 'bad-' + kept.length + '-' + name.replace(/[^a-z]/gi, '') + '.json'); fs.writeFileSync(f2, text);
      await p.evaluate(() => { document.getElementById('fRestore').value = ''; });   // (the game's own Restore button does this before it opens the file chooser)
      await p.setInputFiles('#fRestore', f2); await p.waitForFunction(() => /not been changed/.test(document.getElementById('bkMsg').textContent), null, { timeout: 8000 }).catch(() => {});
      const msg = await p.textContent('#bkMsg');
      if (!/not been changed/.test(msg) || JSON.stringify(await save(p)) !== before || await shown(p, '#bkYes')) kept.push(name + ': ' + msg);
      await p.evaluate(() => { document.getElementById('bkMsg').textContent = ''; });
    }
    check('Files that are not a backup, are damaged, carry markup or come from a newer version change nothing and say so (7 kinds)', kept.length === 0, kept.join(' | '));
    await p.evaluate(() => { document.getElementById('fRestore').value = ''; });
    await p.setInputFiles('#fRestore', file); await p.waitForSelector('#bkYes', { state: 'visible', timeout: 8000 });
    const offer = await p.textContent('#card');
    check('A good backup is shown before anything changes: what is in it and what is on this device now', /4 of 40 lessons/.test(offer) && /4 patients helped/.test(offer) && /Sam/.test(offer) && /0 lessons finished/.test(offer) && JSON.stringify(await save(p)) === before, offer.slice(0, 160));
    await act(p, '#bkNo'); await pump(p, 2);
    check('Cancel keeps the progress on this device exactly as it was', JSON.stringify(await save(p)) === before && !(await shown(p, '#bkYes')));
    await p.evaluate(() => { document.getElementById('fRestore').value = ''; });
    await p.setInputFiles('#fRestore', file); await p.waitForSelector('#bkYes', { state: 'visible', timeout: 8000 });
    await drain(p); await Promise.all([p.waitForNavigation({ timeout: 120000 }), p.click('#bkYes')]);
    await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2); await p.uncheck('#sndOn'); await p.click('#bStart'); await pump(p, 20);
    s = await save(p);
    const prev = await p.evaluate((k) => localStorage.getItem(k + '.previous'), KEY);
    check('Restore replaces the progress, reloads, and the hospital shows it (4 stars, 4 helped, the same doctor)', (await H(p, 'lessonCount')) === 4 && (await H(p, 'life')).helped === 4 && s.name === 'Sam' && (await H(p, 'rewards')).look.style === 'curly' && JSON.stringify(s.lessons) === JSON.stringify(DONE.lessons) && /4/.test(await p.textContent('#stars')), JSON.stringify(s.lessons));
    check('The progress that was replaced is kept once as a safety copy, and the original game\'s save is untouched', prev === before && (await mainSave(p)) === MAIN);
    await p.context().close();

    // ================= 11. a phone: touch, portrait and landscape =================
    const ph = await open('?seed=3', Object.assign({}, devices['iPhone 13']));
    check('On a phone the words never mention the keyboard: the hint, and the action button', !/WASD|Arrow keys|Space/.test(await ph.textContent('#hint')) && await ph.evaluate(() => document.body.classList.contains('touch')));
    const fitBar = await ph.evaluate(() => { const r = document.getElementById('bSound').getBoundingClientRect(); return r.right <= innerWidth && r.left > innerWidth / 2 && r.width >= 44 && r.height >= 44; });
    check('The settings button stays on screen in portrait, beside the first-patient chip', fitBar && await shown(ph, '#goal'));
    const sg = await H(ph, 'screenOfGround', [0.5, 2.6]); await ph.touchscreen.tap(sg.x, sg.y); await pump(ph, 3);
    const w1 = await H(ph, 'walk'); await pump(ph, 200); q = await H(ph, 'pos');
    check('A tap on the floor walks the doctor there', !!w1 && Math.hypot(q.x - 0.5, q.z - 2.6) < 0.35, q.x.toFixed(2) + ',' + q.z.toFixed(2));
    // tap a person who is some way off: the doctor walks over and the conversation opens
    const who = (await H(ph, 'whoCanTalk')).filter((c) => c.name === 'Nurse Sam')[0];
    // stand about 3.4 m away, at a spot from which she is on the screen (from her right she can be just off the left edge of an
    // upright phone, and then the tap lands outside the screen: that made this check depend on where she happened to stand)
    let ps = null;
    for (const [dx, dz] of [[3.2, 1.2], [0, 3.4], [-3.2, 1.2], [2.4, 2.4], [-2.4, 2.4]]) {
      await H(ph, 'teleport', [who.x + dx, who.z + dz]); await H(ph, 'setCam', ['high', 0, 1]); await pump(ph, 30);
      ps = await H(ph, 'screenOf', [who.x, 1.0, who.z]); const vp0 = ph.viewportSize();
      if (ps.x > 30 && ps.x < vp0.width - 30 && ps.y > 90 && ps.y < vp0.height - 160) break;
    }
    await ph.touchscreen.tap(ps.x, ps.y); await pump(ph, 3);
    const w2 = await H(ph, 'walk'); await pump(ph, 260);
    check('A tap on someone across the room walks over and starts talking to them', !!w2 && (await H(ph, 'talkState')).with === 'Nurse Sam', JSON.stringify((await H(ph, 'talkState')).with));
    await bye(ph);
    // a finger on a card's closing button, right where the action button lies underneath: the browser's own follow-up click
    // must not land on the action button and open the card again
    await H(ph, 'teleport', [2.25, 2.0]); await pump(ph, 20);
    await ph.waitForSelector('#prompt', { state: 'visible', timeout: 15000 }).catch(async () => { throw new Error('the action button stays hidden by the sticker wall: ' +
      JSON.stringify({ talk: await H(ph, 'talkState'), pos: await H(ph, 'pos'), lesson: await H(ph, 'lesson'), prompt: await ph.evaluate(() => { const e = document.getElementById('prompt'); return { d: e.style.display, txt: e.textContent, cls: document.body.className }; }) })); });
    await ph.tap('#prompt', { force: true }); await pump(ph, 30);
    const gt = await ph.evaluate(() => { const pr = document.getElementById('prompt').getBoundingClientRect(); let hit = null;
      document.querySelectorAll('#overlay button').forEach((e) => { const r = e.getBoundingClientRect(); const l = Math.max(r.left, pr.left), t = Math.max(r.top, pr.top), rr = Math.min(r.right, pr.right), bb = Math.min(r.bottom, pr.bottom);
        if (!hit && rr - l > 6 && bb - t > 6 && /Back to the hospital/.test(e.textContent)) hit = { x: (l + rr) / 2, y: (t + bb) / 2 }; });
      return { open: document.getElementById('overlay').style.display === 'flex', hit }; });
    if (gt.hit) await ph.touchscreen.tap(gt.hit.x, gt.hit.y);
    const shutNow = await ph.evaluate(() => document.getElementById('overlay').style.display !== 'flex'); await pump(ph, 40);
    check('A finger on "Back to the hospital" where the action button lies underneath closes the card, and it stays closed', gt.open && !!gt.hit && shutNow && await ph.evaluate(() => document.getElementById('overlay').style.display !== 'flex'), JSON.stringify(gt));
    await ph.tap('#prompt', { force: true }); await pump(ph, 30);
    check('A tap on the action button itself straight afterwards still opens the card', await ph.evaluate(() => document.getElementById('overlay').style.display === 'flex'));
    await H(ph, 'closeOverlay'); await pump(ph, 5);
    const gp = (await H(ph, 'talkState')).guide || { x: -6.1, z: -2.3 };
    await H(ph, 'teleport', [gp.x, gp.z]); await pump(ph, 8);
    const pb = await ph.evaluate(() => { const r = document.getElementById('prompt').getBoundingClientRect(); return { h: r.height, right: innerWidth - r.right, bottom: innerHeight - r.bottom, left: r.left, text: document.getElementById('prompt').innerText }; });
    check('The action button is big and under the right thumb, clear of the joystick', pb.h >= 52 && pb.right < 40 && pb.bottom < 120 && pb.left > 140 && /Meet Zoe/.test(pb.text) && !/Space/.test(pb.text), JSON.stringify(pb));
    await ph.tap('#prompt', { force: true }); await pump(ph, 90);
    st = await H(ph, 'stage');
    const sheetP = await ph.evaluate(() => { const c = document.querySelector('#lesson .lsn-card').getBoundingClientRect(); return { top: c.top, h: c.height, w: c.width, bottom: innerHeight - c.bottom }; });
    check('Portrait: the scene is above and the lesson sheet below, no wider than the screen', st.on && sheetP.w <= ph.viewportSize().width + 1 && sheetP.bottom < 2 && sheetP.top > ph.viewportSize().height * 0.3 && st.offset.y > 60, JSON.stringify(sheetP));
    await act(ph, '#lesson .lsn-go', 'tap'); await pump(ph, 90); st = await H(ph, 'stage');
    const vp = ph.viewportSize(), topArea = (await ph.evaluate(() => document.querySelector('#lesson .lsn-card').getBoundingClientRect().top));
    check('Portrait: the three spots are on Zoe, above the sheet, and far enough apart for a finger', st.spots.length === 3 && st.spots.every((a) => a.x > 24 && a.x < vp.width - 24 && a.y > 24 && a.y < topArea - 10) && far(st.spots[0], st.spots[1]) && far(st.spots[0], st.spots[2]) && far(st.spots[1], st.spots[2]), JSON.stringify(st.spots) + ' sheet top ' + Math.round(topArea));
    await ph.tap('#lesson .stg-spot[aria-label="wrist"]', { force: true }); await pump(ph, 20);
    check('A finger on the right spot works', (await H(ph, 'stage')).spots.find((x) => x.label === 'wrist').done && await shown(ph, '#lesson .nextbtn'));
    await ph.setViewportSize({ width: 844, height: 390 }); await pump(ph, 60);
    const sheetL = await ph.evaluate(() => { const c = document.querySelector('#lesson .lsn-card').getBoundingClientRect(); return { left: c.left, right: innerWidth - c.right, bottom: c.bottom, h: innerHeight }; }); st = await H(ph, 'stage');
    check('Landscape: the sheet moves to the right-hand side and the scene to the left', sheetL.left > 844 * 0.45 && sheetL.right >= 0 && sheetL.bottom <= sheetL.h + 1 && st.offset.x > 60, JSON.stringify(sheetL));
    const r4 = await playCase(ph);
    check('The lesson can be finished on the phone too', r4 === 'done');
    await ph.context().close();
    // the start panel on small phones held sideways (the second size is about what Safari leaves on an iPhone 13 with its bars showing)
    for (const [w, h] of [[667, 375], [844, 340]]) {
      const pl = await open('?seed=3', { viewport: { width: w, height: h }, hasTouch: true, isMobile: true }, null, false);
      const fitS = await pl.evaluate(() => { const pn = document.querySelector('#start .panel'), r = pn.getBoundingClientRect(), b = document.getElementById('bStart').getBoundingClientRect(); return { ok: r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && b.bottom <= innerHeight && b.top >= 0 && b.height >= 44 && pn.scrollHeight <= pn.clientHeight + 1, panel: Math.round(r.height), start: Math.round(b.bottom), left: Math.round(r.left) }; });
      check('The make-your-doctor panel fits a phone held sideways (' + w + ' x ' + h + ') with Start in view and no scrolling, and leaves room for the doctor', fitS.ok && fitS.left > w / 3, JSON.stringify(fitS));   // at least a third of the screen is left for the doctor
      await pl.context().close();
    }
    // ================= 12. reduced motion; older saves =================
    const rm = await open('?seed=3', { viewport: { width: 1000, height: 720 }, reducedMotion: 'reduce' });
    await H(rm, 'teleport', [-4.5, -5.2]); await pump(rm, 6); await rm.keyboard.press('Space'); await pump(rm, 4); await act(rm, '#card [data-l="cardio-2"]'); await pump(rm, 10);
    const r5 = await playCase(rm); await pump(rm, 5);
    check('With reduced motion the staged lesson still works from start to finish, without the shower of stars', r5 === 'done' && (await H(rm, 'stage')).sticker && (await rm.$$('#lesson .confetti')).length === 0);
    await rm.context().close();
    const old = await open('?seed=3', null, JSON.stringify({ shirt: '#ef5350', ecg: true, helped: 2, lessons: { 'ent-1': '2026-11-10' }, lessonAt: { 'kidney-2': 2 }, audio: { music: false, sfx: false, mv: 0.45, sv: 0.7 } }));
    rw = await H(old, 'rewards');
    check('A v17 save still loads as it was (red scrubs, 2 lessons, 2 helped, a lesson waiting at step 2) and gets the default look', rw.look.shirt === '#ef5350' && rw.look.style === 'short' && (await H(old, 'lessonCount')) === 2 && (await H(old, 'life')).helped === 2 && (await save(old)).lessonAt['kidney-2'] === 2 && !rw.goal);
    await old.context().close();

    check('No Content-Security-Policy violations', csp.length === 0, csp.slice(0, 2).join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } catch (e) { failed++; console.log('FAIL  the test run itself stopped: ' + (e && e.stack || e)); }
  finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} v18 checks passed (Chromium, fixed seed and 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
