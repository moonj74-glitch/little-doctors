'use strict';
// LD NESv19 pre-flight for Jason's physical iPhone playtest of the cartoon hospital (v19 build since LD NESv22).
// It serves cartoon-demo.html exactly the way tools/iphone-playtest/serve-iphone-playtest.ps1 does (the file at "/",
// the site's _headers, Cache-Control: no-store, 404 for anything else), reached through this machine's NETWORK address
// over plain http (not localhost), as an iPhone on home Wi-Fi would reach Jason's PC. It then runs the playtest journey
// (the v17 journey A-E; PLAYTEST-IPHONE-V24.md is the current checklist) in Chromium's iPhone 13 emulation with real touch events.
// This is NOT Safari and NOT a real iPhone: it only shows the build is ready to be tried on one.
//   node tests/iphone-playtest-preflight.js
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os'), crypto = require('node:crypto');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const body = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const ps1 = fs.readFileSync(path.join(root, 'tools', 'iphone-playtest', 'serve-iphone-playtest.ps1'), 'utf8');
const cmd = fs.readFileSync(path.join(root, 'tools', 'iphone-playtest', 'Start-iPhone-Playtest.cmd'));
const extra = [];
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) extra.push([m[1], m[2].trim()]); });
let checks = 0, failed = 0;
const check = (name, ok, extra2) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra2 ? '  :: ' + extra2 : '')); };

(async () => {
  // ---- the launcher files themselves (static: they cannot be run here) ----
  const sha = crypto.createHash('sha256').update(body).digest('hex');
  const expected = (/\$ExpectedSha256 = '([0-9a-f]{64})'/.exec(ps1) || [])[1];
  check('The launcher checks for exactly this cartoon-demo.html (SHA-256 matches)', expected === sha, sha);
  check('The launcher files are plain ASCII (Windows PowerShell 5.1 reads them correctly)', !/[^\x00-\x7f]/.test(ps1) && !/[^\x00-\x7f]/.test(cmd.toString('latin1')));
  check('Start-iPhone-Playtest.cmd has Windows line endings and runs the script for this window only (no system change)', /\r\n/.test(cmd.toString()) && !/(^|[^\r])\n/.test(cmd.toString()) && /-ExecutionPolicy Bypass -File "%~dp0serve-iphone-playtest\.ps1"/.test(cmd.toString()));
  // ---- the same responses as the PowerShell server ----
  const srv = http.createServer((q, r) => {
    const clean = q.url.split('?')[0];
    if ((q.method === 'GET' || q.method === 'HEAD') && (clean === '/' || clean === '/cartoon-demo.html')) {
      const h = { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-store', Connection: 'close' };
      extra.forEach(([k, v]) => { h[k] = v; });
      r.writeHead(200, h); r.end(q.method === 'HEAD' ? undefined : body);
    } else { r.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); r.end('Not found'); }
  });
  await new Promise((ok) => srv.listen(0, '0.0.0.0', ok));
  const ip = Object.values(os.networkInterfaces()).flat().find((a) => a && a.family === 'IPv4' && !a.internal);
  const url = 'http://' + (ip ? ip.address : '127.0.0.1') + ':' + srv.address().port + '/';
  console.log('  serving the v24 build at ' + url + (ip ? ' (a network address, not localhost)' : ' (no network address found: localhost)'));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  try {
    const ctx = await browser.newContext(Object.assign({}, devices['iPhone 13']));
    await ctx.addInitScript(() => {           // a fixed 60 fps clock, so the journey runs the same every time
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
    });
    // a separate "original game" save on the same origin is never touched (the cartoon demo keeps its own key)
    const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
    await ctx.addInitScript((m) => { if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', m); }, MAIN);
    const watch = (p) => { p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); }); };
    const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
    const pump = (p, n) => p.evaluate((n) => __pump(n), n);
    // An element can go away while the tool waits for it to hold still (a card that has just been sorted, a button of the step
    // that has just ended). That tap is then skipped and said so, and the caller looks again, rather than the run hanging on it.
    async function tapEl(p, handle) {
      const there = () => handle.evaluate((x) => x.isConnected && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden').catch(() => false);
      for (let i = 0; ; i++) {                       // as patient as before (30 s) with an element that is still there
        try { await handle.scrollIntoViewIfNeeded({ timeout: 5000 }); break; }
        catch (e) {
          if (!(await there())) { let what = '?'; try { what = await handle.evaluate((x) => (x.className || x.tagName) + ' "' + (x.textContent || '').trim().slice(0, 30) + '"'); } catch (e2) {}
            console.log('  (a tap was skipped: ' + what + ' went away before it could be tapped)'); await pump(p, 1); return false; }
          if (i >= 5) throw e;
        }
      }
      const b = await handle.boundingBox(); if (!b) return false; await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await pump(p, 1); return true; }
    async function tap(p, sel) { await p.waitForSelector(sel, { state: 'visible', timeout: 15000 }); if (!(await tapEl(p, await p.$(sel)))) throw new Error('could not tap ' + sel); return true; }
    async function joystick(p, dx, dy, frames) {   // a finger on the joystick (real touch events through Chrome DevTools)
      const c = await p.context().newCDPSession(p), b = await (await p.$('#joy')).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] });
      await pump(p, frames);
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pump(p, 2);
    }
    async function playByTouch(p) {                 // finishes the open lesson by tapping, as a stuck child would (Help, then the glowing control)
      for (let k = 0; k < 300; k++) {
        const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === 'feedback') return 'done';
        const target = await p.evaluateHandle(() => { const box = document.querySelector('#lesson');   // v18: a staged lesson has its spots on the patient, outside the sheet
          const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
          const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
          const e = first('.lsn-go') || first('.nextbtn') || first('.actionbtn'); if (e) return e;
          const ans = box.querySelector('.answerbtn'); if (vis(ans) && !ans.dataset.t) { ans.dataset.t = 1; return ans; }
          const h = [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'));
          if (h.length) return h[0];
          const hb = first('.helpbtn'); if (hb && !hb.dataset.t) { hb.dataset.t = 1; setTimeout(() => { delete hb.dataset.t; }, 600); return hb; }
          return [...box.querySelectorAll('.sortitem')].find((x) => vis(x) && !x.classList.contains('done')) || null; });
        const el = target.asElement();
        if (el) await tapEl(p, el); else await p.waitForTimeout(300);
      }
      return 'stuck';
    }
    // ---- A. fresh start ----
    let p = await ctx.newPage(); watch(p);
    await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2);
    check('A. Safari-style page load at the PC\'s address: the start screen appears', await p.isVisible('#bStart'));
    check('A. Plain http on the home network (not a secure context) is enough: the game needs no https-only features', (await p.evaluate(() => window.isSecureContext)) === false || !ip);
    await p.uncheck('#sndOn'); await tap(p, '#bStart'); await pump(p, 30);
    check('A. A fresh start: no lessons finished yet in this separate test address', (await H(p, 'lessonCount')) === 0);
    check('A. The hospital is drawn', (await H(p, 'mem')).calls > 10, 'draw calls ' + (await H(p, 'mem')).calls);
    let q0 = await H(p, 'pos'); await joystick(p, 0, -50, 60); let q1 = await H(p, 'pos');
    check('A. Touch movement: the joystick walks the player', Math.hypot(q1.x - q0.x, q1.z - q0.z) > 0.8, Math.hypot(q1.x - q0.x, q1.z - q0.z).toFixed(2) + ' m');
    // v18: the turn/zoom/close-up controls moved into Settings (the gear); dragging the picture still turns the view
    const y0 = (await H(p, 'cam')).yaw; await tap(p, '#bSound'); await pump(p, 2); await tap(p, '#bRotL'); await pump(p, 10); await tap(p, '#setClose'); await pump(p, 2);
    check('A. Camera controls (in Settings) respond to taps', Math.abs((await H(p, 'cam')).yaw - y0) > 0.1);
    // ---- B. explore ----
    await H(p, 'teleport', [4.6, 7.25]); await pump(p, 4);
    const near = await H(p, 'nearUse');
    if (near !== 'person:Nurse Kofi') { await H(p, 'talkTo', ['Nurse Kofi']); } else { await tap(p, '#prompt'); }
    await pump(p, 2);
    check('B. Talking to Nurse Kofi (tap the prompt)', (await H(p, 'talkState')).with === 'Nurse Kofi' && await p.isVisible('#talk'), near);
    await tap(p, '#talkOpts .bye'); await tap(p, '#bDir'); await pump(p, 2);
    const card = await p.textContent('#card');
    check('B. The directory lists all 12 specialties', ['Cardiology', 'Orthopedics', 'Respiratory', 'Dentistry', 'Ear, Nose & Throat', 'Optometry', 'Dermatology', 'Neurology', 'Gastroenterology', 'Nephrology & Urology', 'Immunology', 'Endocrinology'].every((n) => card.includes(n)));
    await tap(p, '#dirClose');
    const floors = [];
    for (const f of [1, 2, 0]) { const lift = [[7.0, 7.0], [47.0, 7.0], [87.0, 7.0]][await H(p, 'floor')]; await H(p, 'teleport', lift); await pump(p, 4); await tap(p, '#prompt'); await pump(p, 2); await tap(p, '#card [data-f="' + f + '"]'); await pump(p, 4); floors.push(await H(p, 'floor')); }
    check('B. The lift visits all three floors (by tapping)', floors.join(',') === '1,2,0', floors.join(','));
    await H(p, 'teleport', [-4.5, 2.2]); await H(p, 'setCam', ['high', 0, 1]); await pump(p, 4);
    await joystick(p, 0, -55, 120);
    q1 = await H(p, 'pos');
    check('B. Walking into a department with the joystick (Cardiology), without getting stuck', q1.z < -0.5, 'z ' + q1.z.toFixed(2));
    // ---- C. learn: one ground-floor lesson and one upper-floor lesson, by touch ----
    const fit = async () => p.evaluate(() => { const c = document.querySelector('#lesson .lsn-card').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth + 1 && c.left >= -1 && c.right <= innerWidth + 1; });
    async function lessonAtStation(dept, id) {
      await H(p, 'travel', [dept]); const st = (await H(p, 'interactAt', [dept])).concat(await H(p, 'interactAt', [{ cardio: 'ecg', ortho: 'xray', resp: 'breath', dental: 'teeth' }[dept] || 'none']))[0];
      await H(p, 'teleport', [st.x, st.z + (st.z < 0 ? 0.3 : 0.1)]); await pump(p, 3); await tap(p, '#prompt'); await pump(p, 2); await tap(p, '#card [data-l="' + id + '"]'); await pump(p, 2);
    }
    await lessonAtStation('cardio', 'cardio-2');
    const fits1 = await fit(), r1 = await playByTouch(p);
    check('C. Ground floor: "Listening to Zoe\'s heart" finished by touch (stethoscope, decisions, blood journey)', r1 === 'done', r1);
    check('C. …and the lesson panel fits the iPhone screen', fits1);
    await tap(p, '#lesson .lsn-done');
    await lessonAtStation('optic', 'optic-2');
    const fits2 = await fit();
    const small = await p.evaluate(() => { const box = document.querySelector('#lesson'); let min = 99; box.querySelectorAll('p,button,span,h3,label').forEach((e) => { if (e.offsetParent && e.textContent.trim()) min = Math.min(min, parseFloat(getComputedStyle(e).fontSize)); }); return min; });
    const r2 = await playByTouch(p);
    check('C. Floor 2: "Pupils and light (Sofia)" finished by touch (examine, pupil model, sorting, a decision)', r2 === 'done', r2);
    check('C. …the panel fits, and its smallest text is at least 11 px', fits2 && small >= 11, 'smallest ' + small + ' px');
    await tap(p, '#lesson .lsn-done');
    check('C. Both lessons are recorded', (await H(p, 'lessonCount')) === 2);
    // ---- D. save and return ----
    await lessonAtStation('kidney', 'kidney-1');
    await tap(p, '#lesson .lsn-go'); await pump(p, 2);
    await tap(p, '#lesson .lsn-back'); await pump(p, 2);
    await p.close();                                   // close the page, as closing the Safari tab
    p = await ctx.newPage(); watch(p);
    await p.goto(url); await p.waitForFunction(() => window.__NES_DEMO__); await pump(p, 2); await p.uncheck('#sndOn'); await tap(p, '#bStart'); await pump(p, 30);
    check('D. After closing and reopening, finished lessons are still recorded (2)', (await H(p, 'lessonCount')) === 2);
    await H(p, 'travel', ['kidney']); const sk = (await H(p, 'interactAt', ['kidney']))[0]; await H(p, 'teleport', [sk.x, sk.z + 0.3]); await pump(p, 3); await tap(p, '#prompt'); await pump(p, 2);
    check('D. The unfinished lesson offers to continue', /Continue \(step 1\)/.test(await p.textContent('#card [data-l="kidney-1"]')));
    await tap(p, '#card [data-l="kidney-1"]'); await pump(p, 2);
    check('D. …and continues at that step', (await H(p, 'lesson')).i === 1);
    await tap(p, '#lesson .lsn-back'); await tap(p, '#bDir'); await pump(p, 2); await tap(p, '#dirHome'); await pump(p, 3);
    const home = await H(p, 'pos');
    check('D. "Back to reception" brings you home', (await H(p, 'floor')) === 0 && Math.hypot(home.x - 4.6, home.z - 6.6) < 0.6);
    check('D. The original game save on this address is untouched', (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    // ---- E. portrait and landscape; a busy hospital ----
    await p.setViewportSize({ width: 844, height: 390 }); await pump(p, 10);
    check('E. Landscape: no sideways scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await H(p, 'lessonOpen', ['endo-1']); await pump(p, 2);
    check('E. Landscape: the lesson panel fits', await fit());
    await tap(p, '#lesson .lsn-back');
    const small2 = await p.evaluate(() => { let min = 999; document.querySelectorAll('#topbar .btn, #prompt').forEach((e) => { if (e.offsetParent) { const r = e.getBoundingClientRect(); min = Math.min(min, r.height, r.width); } }); return min; });
    check('E. Top-bar buttons are at least 44 px (comfortable touch targets)', small2 >= 44, 'smallest ' + small2 + ' px');
    await p.setViewportSize({ width: 390, height: 664 }); await pump(p, 10);
    const s = await H(p, 'lifeAdvance', [300]); await pump(p, 30);
    check('E. Five minutes of patients arriving and leaving: the page keeps running', s.arrivals > 5 && s.departures > 3 && (await H(p, 'mem')).calls > 10, s.arrivals + ' arrived, ' + s.departures + ' left');
    await ctx.close();
    check('No Content-Security-Policy violations (served with the site\'s headers)', csp.length === 0, csp.join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} iPhone playtest pre-flight checks passed (Chromium iPhone 13 emulation over plain http on a network address; NOT Safari, NOT a real iPhone).`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
