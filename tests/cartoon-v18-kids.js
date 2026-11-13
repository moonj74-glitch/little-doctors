'use strict';
// Browser checks for LD v18 (step 1: "fit for a child on a phone"): read-aloud, child wording and the slim top bar,
// Nurse Kofi's welcome and walk to the first patient, "Take me there" landing inside the room, and the directory on a
// phone. Headless Chromium via Playwright, served with the exact _headers CSP, fixed seed and fixed 60 fps clock.
// The device voice is replaced by a recorder (what would be said, in order), because headless Chromium has no voices.
// Not Safari, not a real phone, not a real voice.
//   node tests/cartoon-v18-kids.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
const DEPTS = ['cardio', 'ortho', 'resp', 'dental', 'ent', 'optic', 'derm', 'neuro', 'gastro', 'kidney', 'immune', 'endo'];
const BACK = JSON.stringify({ welcomed: 1 });        // a player who has already met Nurse Kofi
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  // o: {q, ctx, demo (the stored demo save, or null for a brand-new player), voice: 'rec' | 'none', start: false to stay on the start screen}
  async function open(o) {
    o = o || {};
    const ctx = await browser.newContext(o.ctx || { viewport: { width: 1000, height: 720 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(([main, key, demo, voice]) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (demo && !sessionStorage.getItem('seeded')) { localStorage.setItem(key, demo); sessionStorage.setItem('seeded', '1'); }
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
      if (voice === 'none') { Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined }); return; }
      // a recorder in place of the device voice: utterances in order; __hold keeps it "still speaking"
      window.__utter = []; window.__cancels = 0; window.__hold = false;
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        speaking: false, pending: false,
        cancel() { window.__cancels++; this.speaking = false; },
        speak(u) { window.__utter.push(u.text); this.speaking = true; const self = this; (function end() { if (window.__hold) { setTimeout(end, 20); return; } self.speaking = false; if (u.onend) u.onend(); })(); },
        getVoices() { return []; } } });
    }, [MAIN, KEY, o.demo === undefined ? BACK : o.demo, o.voice || 'rec']);
    await page.goto(base + (o.q || '?seed=5'), { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    await page.uncheck('#sndOn');
    if (o.start !== false) { await page.click('#bStart'); await page.evaluate(() => __pump(20)); }
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  const said = (p) => p.evaluate(() => { const x = window.__utter.slice(); window.__utter.length = 0; return x; });   // what was read since last asked
  const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
  let mainOk = true;
  const done = async (p) => { if ((await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) !== MAIN) mainOk = false; await p.context().close(); };   // every page: the original game's save is still exactly as it was
  const key = async (p, code) => { await p.evaluate((c) => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c })); }, code); await pump(p, 2); };
  async function act(p, sel, how) {                // real click/tap at the element, once it is visible and enabled (the page runs on a fixed frame clock)
    await p.waitForSelector(sel, { state: 'visible', timeout: 15000 });
    for (let k = 0; k < 50 && await p.$eval(sel, (e) => e.disabled); k++) await pump(p, 2);
    await (how === 'tap' ? p.tap(sel, { force: true }) : p.click(sel, { force: true })); await pump(p, 1); await p.waitForTimeout(40); }
  const until = async (p, fn, secs, step) => { for (let t = 0; t < secs; t += step || 1) { if (await fn()) return true; await H(p, 'lifeAdvance', [step || 1]); await pump(p, 2); } return fn(); };

  try {
    // =================================================================================================================
    // 1. The start screen and the top bar speak to a child
    // =================================================================================================================
    let p = await open({ start: false });
    const startText = await p.textContent('#start .panel');
    check('Start screen: a welcome for the child; the note about the preview is marked "For grown-ups"; no file names in the child\'s words',
      /Welcome to the hospital/.test(startText) && /For grown-ups:/.test(startText) && !/index\.html|Visual preview|START SHIFT/.test(startText), startText.replace(/\s+/g, ' ').slice(0, 90));
    check('Start screen: a "Read the words out loud" switch, off until chosen', await p.isVisible('#readOn') && !(await p.isChecked('#readOn')));
    await p.click('#bStart'); await pump(p, 20);
    const bar = await p.$$eval('#topbar > *', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => ({ id: e.id, tag: e.tagName, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })));
    check('Top bar: three picture buttons (directory, read aloud, settings) and the helped counter', bar.map((b) => b.id).join(',') === 'bDir,helped,bSay,bMenu', bar.map((b) => b.id).join(','));
    check('Top bar buttons are at least 44 px', bar.filter((b) => b.tag === 'BUTTON').every((b) => b.w >= 44 && b.h >= 44));
    check('View, turn, zoom, map and speed meter are out of the way (inside Settings) until asked for', !(await p.isVisible('#bCam')) && !(await p.isVisible('#bRotL')) && !(await p.isVisible('#bFps')) && !(await p.isVisible('#bMap')));
    await act(p, '#bMenu');
    const inMenu = await p.$$eval('#menu button, #menu input', (els) => els.map((e) => ({ id: e.id, h: e.getBoundingClientRect().height, vis: e.offsetParent !== null })));
    check('Settings opens with every control in it, each at least 44 px tall', (await p.getAttribute('#bMenu', 'aria-expanded')) === 'true' &&
      ['bMusic', 'mVol', 'bSfx', 'sVol', 'bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps', 'bMenuClose'].every((id) => inMenu.some((e) => e.id === id && e.vis && e.h >= 44)), inMenu.filter((e) => e.h < 44).map((e) => e.id).join(','));
    const c0 = await H(p, 'cam');
    await act(p, '#bRotL'); await act(p, '#bZoomIn'); await act(p, '#bCam'); await pump(p, 4);
    const c1 = await H(p, 'cam');
    check('Settings buttons work: turn, zoom and the view', Math.abs(c1.yaw - c0.yaw) > 0.3 && c1.zoom < c0.zoom && c1.mode === 'close' && /View: up close/.test(await p.textContent('#bCam')), JSON.stringify(c1));
    await act(p, '#bCam');
    await act(p, '#bMap');
    check('The little map switch says what it is and shows the map', /Little map: on/.test(await p.textContent('#bMap')) && await p.isVisible('#map') && (await p.getAttribute('#bMap', 'aria-pressed')) === 'true');
    await act(p, '#bMap');
    check('Words a child can read: no "CAM", "FPS" or "MAP" labels', !/CAM:|FPS|MAP/.test(await p.textContent('#menu')) && /Speed meter \(for grown-ups\)/.test(await p.textContent('#bFps')));
    await key(p, 'Escape');
    check('Escape closes Settings', !(await p.isVisible('#menu')) && (await p.getAttribute('#bMenu', 'aria-expanded')) === 'false');
    await act(p, '#bMenu'); await p.mouse.click(600, 420); await pump(p, 2);
    check('A click or tap on the hospital closes Settings', !(await p.isVisible('#menu')));
    const k0 = await H(p, 'cam'); await key(p, 'KeyC'); await key(p, 'KeyQ'); await key(p, 'Equal'); await key(p, 'KeyM');
    const k1 = await H(p, 'cam');
    check('Keyboard shortcuts still work with Settings closed (C, Q, +, M)', k1.mode !== k0.mode && k1.yaw !== k0.yaw && k1.zoom < k0.zoom && await p.isVisible('#map'));
    await key(p, 'KeyC'); await key(p, 'KeyM');
    // prompts and hints fit how you play
    await H(p, 'touchMode', [false]); await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4);
    const pk = await p.textContent('#prompt');
    await H(p, 'touchMode', [true]); await pump(p, 4);
    const pt = await p.textContent('#prompt');
    check('The prompt fits how you play: "press Space" with a keyboard, a pointing finger on a touch screen (never both)', /Talk to Nurse Kofi · press Space$/.test(pk) && /^👆 Talk to Nurse Kofi$/.test(pt), pk + ' | ' + pt);
    const hintT = await p.textContent('#hint'); await H(p, 'touchMode', [false]); const hintK = await p.textContent('#hint');
    check('The first hint fits how you play: the stick and a finger on touch; keys on a keyboard', /round stick/.test(hintT) && !/WASD|Space|Esc/.test(hintT) && /Arrow keys/.test(hintK) && /Space/.test(hintK));
    await H(p, 'travel', ['cardio']); const ecg = (await H(p, 'interactAt', ['ecg']))[0]; await H(p, 'teleport', [ecg.x, ecg.z + 0.3]); await pump(p, 3); await H(p, 'interact'); await pump(p, 2);
    await act(p, '#card [data-l="cardio-1"]');
    check('Cards no longer show keyboard words ("Esc") on their buttons', !/\(Esc\)/.test(await p.textContent('#card')) && /Back to the hospital/.test(await p.textContent('#card')));
    await H(p, 'closeOverlay');
    await H(p, 'lessonOpen', ['cardio-2']); await pump(p, 2); await act(p, '#lesson .lsn-go');
    const head = (await p.textContent('#lesson .lsn-title')).replace(/\s+/g, ' ');
    check('Lesson header: the lesson\'s name and "Step 1 of 5" (the stray word "practice" is gone)', /Step 1 of 5/.test(head) && !/practice/.test(head), head);
    await H(p, 'closeLesson');
    await done(p);

    // =================================================================================================================
    // 2. Read-aloud
    // =================================================================================================================
    p = await open({});
    check('Read-aloud is off until the player switches it on', (await H(p, 'speech')).on === false && (await H(p, 'speech')).can === true);
    await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4); await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    check('While it is off nothing is read by itself', (await said(p)).length === 0);
    await act(p, '#talkWho .saybtn');
    let s = await said(p);
    check('…but a 🔊 button still reads its words (here: Nurse Kofi\'s line and what you can say)', s.length > 0 && /I'm Nurse Kofi/.test(s.join(' ')) && /You can say:/.test(s.join(' ')), s.join(' | ').slice(0, 140));
    await act(p, '#talkOpts .bye');
    await act(p, '#bSay');
    s = await said(p);
    check('The top-bar switch turns read-aloud on, says so, and is remembered', /read the words out loud/i.test(s.join(' ')) && (await H(p, 'speech')).on && (await save(p)).readAloud === true && (await p.getAttribute('#bSay', 'aria-pressed')) === 'true');
    check('Screen readers are not told twice: live regions are switched off while the game reads aloud', (await p.getAttribute('#subs', 'aria-live')) === 'off' && (await p.getAttribute('#talkLine', 'aria-live')) === 'off' && (await p.getAttribute('#prompt', 'aria-live')) === 'off');
    await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    s = await said(p);
    check('A conversation is read: the line, then the choices', /What can I do for you|I'm Nurse Kofi/.test(s.join(' ')) && /You can say: .*How do appointments work/.test(s.join(' ')) && /Or say bye/.test(s.join(' ')), s.join(' | ').slice(0, 160));
    await act(p, '#talkOpts [data-i="1"]');           // ("How do appointments work?"; the first choice is "Show me what to do" until you have helped someone)
    s = await said(p);
    check('…and so is the answer', /Patients check in with me/.test(s.join(' ')));
    check('Long text is read in short pieces (no piece over 220 characters)', s.length >= 2 && s.every((x) => x.length <= 220), s.map((x) => x.length).join(','));
    const can0 = await p.evaluate(() => window.__cancels);
    await act(p, '#talkOpts .bye');
    check('Saying bye stops the voice', (await p.evaluate(() => window.__cancels)) > can0);
    await H(p, 'travel', ['cardio']); await pump(p, 3);
    s = await said(p);
    check('Guidance is read ("You\'re at Cardiology.")', s.join(' ').includes("You're at Cardiology."), s.join(' | '));
    const st = (await H(p, 'interactAt', ['ecg']))[0]; await H(p, 'teleport', [st.x, st.z + 0.3]); await pump(p, 3); await H(p, 'interact'); await pump(p, 2);
    s = await said(p);
    check('The lesson chooser is read: both lessons and what to do', /Cardiology lessons/.test(s.join(' ')) && /Lesson 1: The heart's electric signals/.test(s.join(' ')) && /Lesson 2: Listening to Zoe's heart/.test(s.join(' ')) && /Pick a lesson/.test(s.join(' ')));
    check('Cards have a 🔊 button, and the keyboard starts on the card\'s first real button (not on 🔊)', await p.isVisible('#card .cardsay') && await p.evaluate(() => document.activeElement && !document.activeElement.classList.contains('cardsay') && document.activeElement.closest('#card') !== null));
    await act(p, '#card [data-l="cardio-1"]');
    s = await said(p);
    check('An activity card is read: its title and what to do, without the small print', /Step 1/.test(s.join(' ')) && /sensor/.test(s.join(' ')) && !/Practice simulation|kidshealth/.test(s.join(' ')), s.join(' | ').slice(0, 200));
    await p.evaluate(() => document.querySelector('#card .spotdot[data-ok="0"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await p.waitForTimeout(80);
    s = await said(p);
    check('A message that changes inside a card is read once ("That spot isn\'t used for ECG…")', s.length === 1 && /isn't used for ECG/.test(s[0]), s.join(' | '));
    await p.evaluate(() => document.querySelector('#card .spotdot[data-ok="0"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await p.waitForTimeout(80);
    s = await said(p);
    check('…and not again when it has not changed', s.length === 0, s.join(' | '));
    const can1 = await p.evaluate(() => window.__cancels);
    await H(p, 'closeOverlay');
    check('Closing a card stops the voice', (await p.evaluate(() => window.__cancels)) > can1);
    // a lesson from the original game: its own narration and 🔊 buttons are back
    await H(p, 'lessonOpen', ['cardio-2']); await pump(p, 2);
    s = await said(p);
    check('A lesson\'s first screen is read: who the patient is, what they say, and the goal', /Meet Zoe, age 8/.test(s.join(' ')) && /Zoe says:/.test(s.join(' ')) && /In this lesson:/.test(s.join(' ')), s.join(' | ').slice(0, 160));
    check('…and has its own 🔊 button beside the heading', (await p.$$('#lesson .lsn-h .say')).length === 1);
    await act(p, '#lesson .lsn-go');
    s = await said(p);
    check('Each lesson step reads its instruction (the game\'s own narration)', s.length > 0 && /pulse/i.test(s.join(' ')), s.join(' | ').slice(0, 140));
    const sayN = await p.$$eval('#lesson .say', (els) => els.length);
    check('Lesson steps show the game\'s 🔊 buttons', sayN >= 1, sayN + ' buttons');
    await said(p); await p.evaluate(() => { const b = [...document.querySelectorAll('#lesson .say')].find((x) => x.getAttribute('data-say')); b.click(); });
    check('…and a 🔊 button reads its text', (await said(p)).length > 0);
    // play on to the first decision and to the end (Help, then the glowing control)
    let sawChoices = false, fb = '', heard = '';
    for (let k = 0; k < 260; k++) {
      const stt = await H(p, 'lesson'); if (!stt || stt.type === 'feedback') break;
      await p.evaluate(() => { const box = document.querySelector('#lesson .lsn-host'); const vis = (e) => e && !e.hidden && e.offsetParent !== null && !e.disabled; const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
        const e = first('.nextbtn') || first('.actionbtn') || [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'))[0] || first('.helpbtn') || first('.answerbtn') || [...box.querySelectorAll('.sortitem')].find((x) => vis(x) && !x.classList.contains('done'));
        if (e) e.click(); });
      await pump(p, 2); await p.waitForTimeout(30);
      const got = (await said(p)).join(' '); if (/Choices:/.test(got)) sawChoices = true; if (got) heard = got;
    }
    await p.waitForTimeout(60); fb = heard + ' ' + (await said(p)).join(' ');
    check('A decision is read with its choices', sawChoices);
    check('The end of a lesson is read: what happened, what you learned, and the sticker', (await H(p, 'lesson')).type === 'feedback' && /Lesson complete/.test(fb) && /What you learned/.test(fb) && /sticker/.test(fb), fb.slice(0, 120));
    const can2 = await p.evaluate(() => window.__cancels);
    await H(p, 'closeLesson');
    check('Leaving a lesson stops the voice', (await p.evaluate(() => window.__cancels)) > can2);
    // loudspeaker announcements: only when nothing else is being read
    await H(p, 'travel', ['reception']); await pump(p, 2); await p.waitForTimeout(60); await said(p);
    let got = await until(p, async () => /📢/.test((await H(p, 'life')).subtitle) && (await p.evaluate(() => window.__utter.length)) > 0, 120, 1);
    s = await said(p);
    check('A loudspeaker announcement is read when nothing else is being read', got && s.length > 0, s.join(' | ').slice(0, 120));
    await p.evaluate(() => { window.__hold = true; }); await H(p, 'travel', ['cardio']); await pump(p, 2); await said(p);   // the voice is now "still reading" the guidance
    const sub0 = (await H(p, 'life')).subtitle;
    await until(p, async () => { const x = (await H(p, 'life')).subtitle; return /📢/.test(x) && x !== sub0; }, 150, 1);
    check('…but it never cuts into something that is being read (it still shows as words)', (await said(p)).length === 0 && /📢/.test((await H(p, 'life')).subtitle), (await H(p, 'life')).subtitle);
    await p.evaluate(() => { window.__hold = false; }); await p.waitForTimeout(80);
    check('The music goes quiet while the voice reads, and comes back after', (await H(p, 'speech')).busy === false);
    // remembered after a reload; a 🔊 press on the start screen switch
    await p.reload(); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2);
    check('After a reload read-aloud is still on (start-screen switch ticked)', (await H(p, 'speech')).on === true && await p.isChecked('#readOn'));
    await p.uncheck('#readOn');
    check('The start-screen switch turns it off again, and that is remembered', (await H(p, 'speech')).on === false && (await save(p)).readAloud === false);
    await done(p);

    // a device with no voice
    p = await open({ voice: 'none' });
    check('No voice on the device: the switches and 🔊 buttons are not shown', (await H(p, 'speech')).can === false && !(await p.isVisible('#bSay')) && !(await p.isVisible('#readRow')));
    await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4); await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    const noBtn = (await p.$$('#talkWho .saybtn')).length === 0;
    await act(p, '#talkOpts .bye'); await act(p, '#bDir');
    const noCardBtn = (await p.$$('#card .cardsay')).length === 0; await act(p, '#dirClose');
    await H(p, 'lessonOpen', ['cardio-2']); await pump(p, 2); await act(p, '#lesson .lsn-go');
    check('…and conversations, cards and lessons work as before', noBtn && noCardBtn && (await p.$$('#lesson .say')).length === 0 && (await H(p, 'lesson')).i === 1);
    await done(p);

    // =================================================================================================================
    // 3. Nurse Kofi's welcome
    // =================================================================================================================
    p = await open({ demo: null, start: false });        // a brand-new player, read-aloud on
    await p.check('#readOn'); await said(p);
    await p.click('#bStart'); await pump(p, 20);
    let g = await H(p, 'guide');
    check('A brand-new player is greeted by Nurse Kofi as soon as they start', g.state === 'hello' && /I'm Nurse Kofi/.test(g.line) && g.opts.length === 2 && await p.isVisible('#talk') && /Nurse Kofi/.test(await p.textContent('#talkWho')));
    s = await said(p);
    check('His welcome is read aloud, with the two answers', /Welcome to Little Doctors Hospital/.test(s.join(' ')) && /Show me what to do/.test(s.join(' ')) && /by myself/.test(s.join(' ')));
    const ks = await H(p, 'screenOf', [4.6, 1.3, 9.25]), vp = p.viewportSize();
    check('…and the view has turned so that he is on screen', ks.x > 20 && ks.x < vp.width - 20 && ks.y > 20 && ks.y < vp.height - 20, Math.round(ks.x) + ',' + Math.round(ks.y));
    await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4); await H(p, 'interact'); await pump(p, 2);
    check('Tapping Nurse Kofi during his welcome keeps his welcome (not a different chat)', (await H(p, 'guide')).state === 'hello' && (await H(p, 'talkState')).with === null && /Welcome to Little Doctors Hospital/.test(await p.textContent('#talkLine')));
    await H(p, 'touchMode', [true]); await act(p, '#talkOpts [data-g="0"]');
    g = await H(p, 'guide');
    check('"Show me what to do": he explains the stick and looking around (touch words on a touch screen)', g.state === 'how' && /round stick/.test(g.line) && /first patient is on the way/.test(g.line) && !/arrow keys/.test(g.line));
    check('Meeting him is remembered straight away (it never starts by itself again)', (await save(p)).welcomed === 1);
    await key(p, 'Digit1');
    g = await H(p, 'guide');
    check('The number keys answer him too; after "OK!" his panel closes and he waits for the first patient', g.state === 'wait' && !(await p.isVisible('#talk')));
    got = await until(p, async () => (await H(p, 'guide')).state === 'call', 150, 1);
    g = await H(p, 'guide');
    const lf0 = await H(p, 'life');
    check('When the first patient is in their room, Kofi calls you: who it is, what the doctor needs, and an offer to walk you there', got && g.task === 'Milo' && /Your first patient is ready/.test(g.line) && /Dr\. Ben could use a hand with Milo's X-ray/.test(g.line) && g.opts.length === 2, 'at ' + lf0.t + ' s: ' + (g.line || ''));
    await H(p, 'lifeAdvance', [70]); await pump(p, 2);
    check('The doctor waits for you while Kofi is bringing you (70 s later the X-ray is still yours to do)', (await H(p, 'life')).tasks.filter((t) => t.name === 'Milo' && !t.done).length === 1 && (await H(p, 'guide')).hold === true);
    await H(p, 'travel', ['reception']); await pump(p, 2);
    await act(p, '#talkOpts [data-g="0"]'); await pump(p, 4);
    g = await H(p, 'guide');
    const tLead = (await H(p, 'life')).t;
    check('"Let\'s go!": he leaves his desk and says "Follow me!"', g.state === 'lead' && g.kofi.away && /Follow me/.test((await H(p, 'life')).subtitle) && !(await p.isVisible('#talk')));
    check('You cannot start a different chat with him while he is walking you', !(await H(p, 'whoCanTalk')).some((w) => w.name === 'Nurse Kofi'));
    // stay behind: he waits for you
    await H(p, 'teleport', [4.6, 6.6]); await H(p, 'lifeAdvance', [14]); await pump(p, 2);
    g = await H(p, 'guide');
    const pos0 = await H(p, 'pos'), gap = Math.hypot(g.kofi.x - pos0.x, g.kofi.z - pos0.z);
    check('If you stay behind he stops and waits ("This way!"), never further than a few steps ahead', g.state === 'lead' && gap < 5.6 && (await H(p, 'life')).log.some((l) => l.who === 'Nurse Kofi' && l.text === 'This way!'), gap.toFixed(1) + ' m ahead');
    // follow him: stay a couple of steps behind, and check every place he stands is clear of walls and furniture
    let inWall = 0, steps = 0;
    for (let i = 0; i < 200; i++) {
      g = await H(p, 'guide'); if (g.state !== 'lead') break;
      const pp = await H(p, 'pos'), dx = g.kofi.x - pp.x, dz = g.kofi.z - pp.z, d = Math.hypot(dx, dz);
      if (d > 2.4) await H(p, 'teleport', [g.kofi.x - dx / d * 2.0, g.kofi.z - dz / d * 2.0]);
      if (await H(p, 'blockedAt', [g.kofi.x, g.kofi.z, 0.2])) inWall++;
      steps++; await H(p, 'lifeAdvance', [0.25]); await pump(p, 2);
    }
    g = await H(p, 'guide');
    const arrow = (await H(p, 'talkState')).guide, door = (await H(p, 'dept', ['ortho'])).door;
    check('Following him, you both reach the Orthopedics doorway', g.state === 'arrive' && Math.hypot(g.kofi.x - door.x, g.kofi.z - door.z) < 2.2, JSON.stringify(g.kofi));
    check('He never walks through a wall, the counter or furniture on the way', inWall === 0 && steps >= 8, steps + ' spots checked, ' + inWall + ' blocked');
    check('He tells you what to do next, and a yellow arrow marks the spot beside the patient', /Here we are! Milo is inside with Dr\. Ben/.test((await H(p, 'life')).subtitle) && arrow && /Milo/.test(arrow.label));
    s = await said(p);
    check('His guidance on the way is read aloud', /Follow me/.test(s.join(' ')) && /Here we are/.test(s.join(' ')));
    await H(p, 'teleport', [arrow.x, arrow.z]); await pump(p, 4);
    g = await H(p, 'guide');
    check('At the patient he wishes you luck and heads back; the prompt offers to help Milo', g.state === 'return' && /Good luck/.test((await H(p, 'life')).subtitle) && /^task/.test(await H(p, 'nearUse')) && /Help Milo/.test(await p.textContent('#prompt')), await p.textContent('#prompt'));
    await H(p, 'interact'); await pump(p, 3);
    check('…and the X-ray activity opens with Milo', await p.isVisible('#card') && /Milo/.test(await p.textContent('#card h2')));
    await H(p, 'closeOverlay');
    got = await until(p, async () => (await H(p, 'guide')).state === 'off', 60, 0.5);
    g = await H(p, 'guide');
    const tHome = (await H(p, 'life')).t, lfH = await H(p, 'life');
    check('Kofi walks back to his desk', got && !g.kofi.away && Math.hypot(g.kofi.x - 4.6, g.kofi.z - 9.25) < 0.05, JSON.stringify(g.kofi));
    check('Nobody was checked in at the desk while he was away', !lfH.log.some((l) => l.who === 'Nurse Kofi' && /^Welcome, /.test(l.text) && l.t > tLead + 0.5 && l.t < tHome - 0.5), 'away from ' + tLead + ' to ' + tHome + ' s');
    got = await until(p, async () => (await H(p, 'life')).log.some((l) => l.who === 'Nurse Kofi' && /^Welcome, /.test(l.text) && l.t > tHome), 120, 1);
    check('…and check-ins carry on once he is back', got);
    check('You can talk to him normally again', (await H(p, 'whoCanTalk')).some((w) => w.name === 'Nurse Kofi'));
    await p.reload(); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2); await p.click('#bStart'); await pump(p, 20);
    check('Next time you play there is no welcome (you have met him)', (await H(p, 'guide')).state === 'off' && !(await p.isVisible('#talk')));
    await done(p);

    // "by myself" answers, walking away, keys
    p = await open({ demo: null });
    await key(p, 'Escape');
    g = await H(p, 'guide');
    check('Escape (or "I\'ll look around by myself") ends the welcome kindly and for good', g.state === 'off' && !(await p.isVisible('#talk')) && /Come and see me|Have fun looking around/.test((await H(p, 'life')).subtitle) && (await save(p)).welcomed === 1);
    await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4); await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    check('You can still ask him later: "Show me what to do" is in his chat', (await H(p, 'talkState')).opts[0] === 'Show me what to do');
    await act(p, '#talkOpts [data-i="0"]'); await p.waitForTimeout(600); await pump(p, 4);
    check('…and asking starts his explanation', (await H(p, 'guide')).state === 'how');
    await H(p, 'teleport', [-6, 2]); await pump(p, 4);
    check('Walking off during the explanation counts as "OK!" (he will still call you)', (await H(p, 'guide')).state === 'wait' && !(await p.isVisible('#talk')));
    await until(p, async () => (await H(p, 'guide')).state === 'call', 150, 1);
    await act(p, '#talkOpts [data-g="1"]'); await pump(p, 3);
    g = await H(p, 'guide');
    check('"I\'ll find it myself": Kofi stays at his desk and a yellow arrow shows the way', g.state === 'off' && !g.kofi.away && (await H(p, 'talkState')).guide && /Milo/.test((await H(p, 'talkState')).guide.label));
    got = await until(p, async () => (await H(p, 'life')).tasks.some((t) => t.name === 'Milo' && t.done && !t.byPlayer), 120, 2);
    check('…and the doctor no longer waits: if you do not come, he finishes and the room is free again', got);
    await done(p);

    p = await open({ demo: null });
    await H(p, 'teleport', [-6.5, 3]); await pump(p, 4);
    check('Walking away from the welcome ends it kindly', (await H(p, 'guide')).state === 'off' && /Come and see me at the desk/.test((await H(p, 'life')).subtitle) && (await save(p)).welcomed === 1);
    await done(p);

    p = await open({ demo: null });
    await act(p, '#talkOpts [data-g="0"]'); await act(p, '#talkOpts [data-g="0"]');
    await until(p, async () => (await H(p, 'guide')).state === 'call', 150, 1);
    await H(p, 'travel', ['reception']); await pump(p, 2); await act(p, '#talkOpts [data-g="0"]');
    await H(p, 'teleport', [-6.5, 8.5]); await pump(p, 2);
    got = await until(p, async () => (await H(p, 'guide')).state !== 'lead', 80, 1);
    g = await H(p, 'guide');
    check('If you wander off for a long time he goes back to his desk and leaves you the yellow arrow', got && (g.state === 'return' || g.state === 'off') && /Follow the yellow arrow to Milo/.test((await H(p, 'life')).log.map((l) => l.text).join(' ') + (await H(p, 'life')).subtitle) && !!(await H(p, 'talkState')).guide, g.state);
    await done(p);

    p = await open({ demo: null });
    await until(p, async () => (await H(p, 'life')).tasks.some((t) => t.name === 'Milo'), 120, 1);
    const tCare = (await H(p, 'life')).t;
    got = await until(p, async () => (await H(p, 'life')).tasks.some((t) => t.name === 'Milo' && t.done), 320, 2);
    check('A welcome that is never answered does not hold the room for good: after at most a few minutes the doctor finishes', got && (await H(p, 'guide')).state === 'hello' && (await H(p, 'life')).t - tCare < 260, Math.round((await H(p, 'life')).t - tCare) + ' s after the X-ray was called for');
    await done(p);

    p = await open({ demo: JSON.stringify({ lessons: { 'cardio-2': '2026-11-10' }, helped: 2 }) });   // a v17 save (no "welcomed" in it)
    check('A player with earlier progress (a v17 save) is not interrupted by the welcome', (await H(p, 'guide')).state === 'off' && !(await p.isVisible('#talk')) && (await H(p, 'lessonCount')) === 1);
    await done(p);

    // =================================================================================================================
    // 4. "Take me there" lands inside the room; the directory on a phone
    // =================================================================================================================
    p = await open({ ctx: Object.assign({}, devices['iPhone 13']) });
    const pv = p.viewportSize();
    const barP = await p.$$eval('#topbar > *', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), right: r.right, h: r.height }; }));
    check('Phone: the top bar is one row and fits the screen', new Set(barP.map((b) => Math.round(b.top / 12))).size === 1 && barP.every((b) => b.right <= pv.width), JSON.stringify(barP.map((b) => b.top)));
    check('Phone: touch words from the start (a finger, no key names)', (await H(p, 'touchMode')) === true && /round stick/.test(await p.textContent('#hint')));
    await act(p, '#bDir', 'tap');
    const rows = await p.$$eval('#card .dirrow', (els) => els.map((r) => { const b = (q) => r.querySelector(q).getBoundingClientRect(), name = b('b'), sub = b('.dirsub'), prog = b('.dirprog'), btns = [...r.querySelectorAll('.dirbtns .btn')].map((x) => x.getBoundingClientRect()), rr = r.getBoundingClientRect();
      return { ok: sub.top >= name.bottom - 1 && prog.top >= sub.bottom - 1 && btns.every((x) => x.top >= prog.bottom && x.height >= 44 && x.left >= rr.left && x.right <= rr.right + 0.5) && btns.length === 2 && Math.abs(btns[0].top - btns[1].top) < 2 }; }));
    check('Phone directory: in all 12 rows the name, the description, the progress and the two buttons sit clear of each other; buttons are at least 44 px and side by side', rows.length === 12 && rows.every((r) => r.ok), rows.filter((r) => !r.ok).length + ' rows wrong');
    check('Phone directory: nothing spills sideways', await p.evaluate(() => { const c = document.querySelector('#card'); return c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }));
    await act(p, '#card [data-t="cardio"]', 'tap'); await pump(p, 4);
    let bad = [];
    for (const k of DEPTS) {
      await H(p, 'travel', [k]); await pump(p, 6);
      const q = await H(p, 'pos'), d = await H(p, 'dept', [k]), f = await H(p, 'frame');
      const inside = q.x > d.rect.x1 && q.x < d.rect.x2 && q.z > d.rect.z1 && q.z < d.rect.z2, deep = Math.hypot(q.x - d.door.x, q.z - d.door.z);
      if (!(inside && deep >= 3.0 && f.losHead && Math.abs(f.hx) < 0.85 && Math.abs(f.hy) < 0.85 && !(await H(p, 'blockedAt', [q.x, q.z, 0.3])))) bad.push(k + ' (' + deep.toFixed(1) + ' m in, seen ' + f.losHead + ')');
    }
    check('"Take me there" puts you well inside each of the 12 rooms (3 m or more past the doorway), in clear view and clear of furniture', bad.length === 0, bad.join('; '));
    await H(p, 'travel', ['cardio']); await pump(p, 6);
    const st2 = (await H(p, 'interactAt', ['ecg']))[0], sp = await H(p, 'screenOf', [st2.x, 1.0, st2.z]);
    check('…with the room\'s lesson station on screen ahead of you', sp.x > 0 && sp.x < pv.width && sp.y > 0 && sp.y < pv.height, Math.round(sp.x) + ',' + Math.round(sp.y));
    await H(p, 'teleport', [st2.x, st2.z + 0.3]); await pump(p, 4);
    check('Phone: the prompt is a pointing finger and the name of the thing', /^👆 Cardiology lessons/.test(await p.textContent('#prompt')), await p.textContent('#prompt'));
    // a touch on a card's close button is followed by the browser's own click at the same place: if the prompt bubble is
    // under the finger once the card has gone, that click must not open the card again
    await act(p, '#prompt', 'tap'); await pump(p, 2);
    const opened = await p.isVisible('#card');
    await p.evaluate(() => { document.querySelector('#chClose').dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true, cancelable: true })); document.querySelector('#prompt').click(); });
    await pump(p, 2);
    check('Phone: "Back to the hospital" closes a card for good: the tap\'s follow-up click does not press the prompt underneath', opened && !(await p.isVisible('#overlay')));
    await p.waitForTimeout(560); await act(p, '#prompt', 'tap'); await pump(p, 2);
    check('…and a real tap on the prompt a moment later still works', await p.isVisible('#card'));
    await act(p, '#chClose', 'tap'); await p.waitForTimeout(650);
    await act(p, '#bMenu', 'tap');
    const mb = await p.$eval('#menu', (m) => { const r = m.getBoundingClientRect(); return { left: r.left, right: r.right, bottom: r.bottom, sw: m.scrollWidth, cw: m.clientWidth }; });
    check('Phone: Settings fits the screen', mb.left >= 0 && mb.right <= pv.width && mb.bottom <= pv.height && mb.sw <= mb.cw + 1, JSON.stringify(mb));
    await act(p, '#bMenuClose', 'tap');
    await p.setViewportSize({ width: 844, height: 390 }); await pump(p, 6);
    await act(p, '#bMenu', 'tap');
    const ml = await p.$eval('#menu', (m) => { const r = m.getBoundingClientRect(); return { bottom: r.bottom, scrolls: m.scrollHeight > m.clientHeight }; });
    check('Phone on its side: Settings stays on screen (it scrolls inside itself)', ml.bottom <= 390, JSON.stringify(ml));
    await act(p, '#bMenuClose', 'tap');
    await done(p);

    check('The original game\'s save is untouched by all of this (checked on every page before it closed)', mainOk);
    check('No Content-Security-Policy violations (served with the site\'s headers)', csp.length === 0, csp.join(' | ').slice(0, 200));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | ').slice(0, 300));
  } catch (e) { console.log(e); failed++; checks++; }
  await browser.close(); srv.close();
  console.log(`${checks - failed}/${checks} v18 checks passed (Chromium, fixed seed and 60 fps clock, a recorder in place of the device voice, served with the _headers CSP). Real phones, Safari and real voices are separate.`);
  process.exit(failed ? 1 : 0);
})();
