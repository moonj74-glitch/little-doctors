'use strict';
// LD NESv5: second QA pass on Vibe's repaired NES demo. Served with the branch's _headers CSP. Real input only
// (keyboard, mouse, HUD buttons, CDP touch); window.__NES_DEMO__ is used only to READ position/camera/fps.
//   node qa-nes-v5.js <checkout> <outdir>
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(ROOT, 'nes-demo.html'));
const headers = {};
fs.readFileSync(path.join(ROOT, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const results = [];
const R = (area, id, pass, detail) => { results.push({ area, id, pass, detail }); console.log((pass === true ? 'PASS ' : pass === false ? 'FAIL ' : 'NOTE ') + '[' + area + '] ' + id + (detail ? ' :: ' + detail : '')); };
const MAIN_SAVE = JSON.stringify({ schema: 5, playerName: 'Avery', introDone: true, stars: 3, completedCaseIds: ['noah-asthma'], stepsDone: { 'noah-asthma': [0, 1, 2, 3, 4] }, settings: { sound: false, readAloud: false } });
const GLSTATS = () => {
  const st = { calls: 0, verts: 0, frames: 0 }; window.__gl = st;
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue; const p = C.prototype;
    const da = p.drawArrays; p.drawArrays = function (m, f, c) { st.calls++; st.verts += c; return da.apply(this, arguments); };
    const de = p.drawElements; p.drawElements = function (m, c) { st.calls++; st.verts += c; return de.apply(this, arguments); };
  }
  const tick = () => { st.frames++; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
};

(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === '/' || q.url.startsWith('/nes-demo.html')) { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); }
    else { r.writeHead(404); r.end(); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/nes-demo.html';
  const browser = await chromium.launch();
  const errors = [];
  async function open(opts, label, noStart) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(GLSTATS);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(label + ': ' + e));
    page.on('console', (m) => { if (m.type() === 'error' || /Content Security Policy/i.test(m.text())) errors.push(label + ': ' + m.text()); });
    await page.goto(url);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('littleDoctors.save.v3', s); }, MAIN_SAVE);
    await page.reload(); await page.waitForTimeout(700);
    if (!noStart) { if (opts && opts.hasTouch) { await page.tap('.swatch:nth-child(4)'); await page.tap('#bStart'); } else { await page.click('.swatch:nth-child(4)'); await page.click('#bStart'); } await page.waitForTimeout(400); }
    return { ctx, page };
  }
  const pos = (p) => p.evaluate(() => window.__NES_DEMO__.pos());
  const cam = (p) => p.evaluate(() => window.__NES_DEMO__.cam());
  const overlay = (p) => p.evaluate(() => getComputedStyle(document.getElementById('overlay')).display === 'flex');
  const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') });
  async function hold(p, key, cond, max) {
    await p.keyboard.down(key); const t0 = Date.now(); let q;
    while (Date.now() - t0 < (max || 6000)) { q = await pos(p); if (cond(q)) break; await p.waitForTimeout(30); }
    await p.keyboard.up(key); await p.waitForTimeout(120); return pos(p);
  }
  async function faceNorth(p) { for (let i = 0; i < 40; i++) { const c = await cam(p); if (Math.abs(Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw))) < 0.2) return; await p.click('#bRotR'); } }
  async function perf(p, label) {
    const a = await p.evaluate(() => Object.assign({}, window.__gl)); await p.waitForTimeout(3000); const b = await p.evaluate(() => Object.assign({}, window.__gl));
    const f = b.frames - a.frames, o = { label, fps: +(f / 3).toFixed(1), callsPerFrame: +((b.calls - a.calls) / f).toFixed(1), vertsPerFrame: Math.round((b.verts - a.verts) / f) };
    R('perf', label, null, JSON.stringify(o)); return o;
  }
  const scale = (p) => p.evaluate(() => { const c = document.getElementById('view'), r = c.getBoundingClientRect(); return { buf: c.width + 'x' + c.height, css: Math.round(r.width) + 'x' + Math.round(r.height), sx: +(r.width / c.width).toFixed(3), sy: +(r.height / c.height).toFixed(3) }; });
  const perfRows = [];

  // ================= DESKTOP =================
  let { ctx, page } = await open({ viewport: { width: 1280, height: 800 } }, 'desktop');
  const sc = await scale(page);
  R('H1', 'Desktop: square pixels (same horizontal and vertical scale)', Math.abs(sc.sx / sc.sy - 1) < 0.02, JSON.stringify(sc));
  R('M1', 'No NaN bounding-sphere console error on load', !errors.some((e) => /NaN/.test(e)), errors.filter((e) => /NaN/.test(e)).length + ' NaN errors');
  await shot(page, '01-desktop-camhigh-start');
  const c0 = await cam(page);
  R('L3', 'Start view faces the departments (camera yaw 0)', Math.abs(c0.yaw) < 0.01 && c0.mode === 'high', JSON.stringify(c0));
  // H4 facing: walk in four directions; the face (+z local, rotated by yaw) must point along the travel direction
  const face = [];
  for (const k of ['KeyW', 'KeyD', 'KeyS', 'KeyA']) {
    const a = await pos(page); await page.keyboard.down(k); await page.waitForTimeout(400); const b = await pos(page); await page.keyboard.up(k);
    const mv = Math.atan2(b.x - a.x, b.z - a.z), fy = b.yaw, diff = Math.abs(Math.atan2(Math.sin(mv - fy), Math.cos(mv - fy)));
    face.push(k + ' ' + (diff * 180 / Math.PI).toFixed(0) + '°');
    if (k === 'KeyW') { await page.keyboard.down('KeyW'); await page.waitForTimeout(250); await shot(page, '02-desktop-walking-away-from-camera'); await page.keyboard.up('KeyW'); }
  }
  R('H4', 'Character faces the direction of travel (angle between facing and movement)', face.every((s) => parseInt(s.split(' ')[1]) < 10), face.join(', '));
  // camera: 360, zoom, switch, keys, wheel
  const y0 = (await cam(page)).yaw; for (let i = 0; i < 18; i++) await page.click('#bRotL');
  R('cam', '◀ button: 18 presses rotate ≥ 360°', (await cam(page)).yaw - y0 >= 2 * Math.PI - 0.01, (((await cam(page)).yaw - y0) * 180 / Math.PI).toFixed(0) + '°');
  for (let i = 0; i < 18; i++) await page.click('#bRotR');
  const yq = (await cam(page)).yaw; await page.keyboard.press('KeyQ'); const yq1 = (await cam(page)).yaw; await page.keyboard.press('KeyE'); await page.keyboard.press('KeyE'); const yq2 = (await cam(page)).yaw;
  R('M4', 'Q and E keys rotate the camera', yq1 > yq && yq2 < yq1, [yq, yq1, yq2].map((v) => v.toFixed(2)).join(' → '));
  const z0 = (await cam(page)).zoom; await page.keyboard.press('Equal'); const z1 = (await cam(page)).zoom; await page.keyboard.press('Minus'); await page.keyboard.press('Minus'); const z2 = (await cam(page)).zoom;
  R('M4', '+ and − keys zoom', z1 < z0 && z2 > z1, [z0, z1, z2].map((v) => v.toFixed(2)).join(' → '));
  await page.click('#bZoomIn'); const zb = (await cam(page)).zoom; await page.mouse.move(640, 400); await page.mouse.wheel(0, 400); const zw = (await cam(page)).zoom;
  R('cam', 'Zoom buttons and mouse wheel work', zb < z2 && zw > zb);
  await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(840, 400, { steps: 8 }); await page.mouse.up();
  R('cam', 'Mouse drag rotates the camera', Math.abs((await cam(page)).yaw - yq2) > 0.5);
  await faceNorth(page);
  const pb = await pos(page); await page.click('#bCam'); const pa = await pos(page);
  R('cam', 'CAM button switches to CLOSE and keeps the position', (await cam(page)).mode === 'close' && pa.x === pb.x && pa.z === pb.z);
  await page.waitForTimeout(200); await shot(page, '03-desktop-camclose-start');
  perfRows.push(await perf(page, 'desktop CAM CLOSE lobby'));
  await page.keyboard.press('KeyC'); R('cam', 'C key switches back to HIGH', (await cam(page)).mode === 'high');
  perfRows.push(await perf(page, 'desktop CAM HIGH lobby'));
  // minimap + staff movement
  await page.click('#bMap'); await page.waitForTimeout(200);
  const mm = () => page.evaluate(() => { const c = document.getElementById('map'), d = c.getContext('2d').getImageData(0, 0, 120, 120).data; const f = (r, g, b) => { let sx = 0, sy = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === r && d[i + 1] === g && d[i + 2] === b) { const k = i / 4; sx += k % 120; sy += Math.floor(k / 120); n++; } return n ? { x: +(sx / n).toFixed(1), y: +(sy / n).toFixed(1), n } : null; }; return { ada: f(60, 188, 252) }; });
  const m1 = await mm(); await page.waitForTimeout(1500); const m2 = await mm();
  R('staff', 'Dr. Ada moves (minimap dot)', m1.ada && m2.ada && Math.hypot(m1.ada.x - m2.ada.x, m1.ada.y - m2.ada.y) > 3, JSON.stringify([m1.ada, m2.ada]));
  // walk to Cardiology
  await hold(page, 'KeyA', (q) => q.x <= -4.5, 6000);
  await hold(page, 'KeyW', (q) => q.z <= 1.0, 6000); await shot(page, '04-desktop-camhigh-cardiology-door');
  let q = await hold(page, 'KeyW', (q) => q.z <= -5.0, 6000);
  R('nav', 'Cardiology reachable (keyboard)', q.z < -1 && q.x < -1, JSON.stringify(q));
  const prompt = await page.evaluate(() => { const e = document.getElementById('prompt'); return getComputedStyle(e).display !== 'none' ? e.textContent : ''; });
  R('ecg', 'ECG prompt shown next to the machine', /ECG machine/.test(prompt), prompt);
  await shot(page, '05-desktop-camhigh-cardiology-ecg');
  await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '06-desktop-camclose-cardiology-ecg'); await page.keyboard.press('KeyC');
  perfRows.push(await perf(page, 'desktop CAM HIGH cardiology'));
  // ===== ECG =====
  const before = await pos(page);
  await page.keyboard.press('Space'); await page.waitForTimeout(200);
  R('ecg', 'Space opens the ECG activity', await overlay(page));
  R('M5', 'Diagram anatomy: the "left leg" spot is on the patient\'s left (viewer\'s right, like the left arm)', await page.evaluate(() => { const leg = document.querySelector('.spotdot[data-s="2"]'), la = document.querySelector('.spotdot[data-s="1"]'); return (+leg.getAttribute('cx') > 60) === (+la.getAttribute('cx') > 60); }), await page.evaluate(() => 'left arm spot cx=' + document.querySelector('.spotdot[data-s="1"]').getAttribute('cx') + ', left leg spot cx=' + document.querySelector('.spotdot[data-s="2"]').getAttribute('cx') + ' (body centre 60; legs at x 40–56 and 64–80)'));
  R('L4', 'Card has dialog semantics and focus moves into it', await page.evaluate(() => { const o = document.getElementById('overlay'); return o.getAttribute('role') === 'dialog' && o.getAttribute('aria-modal') === 'true' && document.getElementById('card').contains(document.activeElement); }), await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.getAttribute('aria-label') || document.activeElement.tagName)));
  await shot(page, '07-ecg-step1-body-diagram');
  // H6: keys inside the card
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(500); await page.keyboard.up('ArrowDown');
  const behind = await pos(page);
  R('H6', 'Arrow keys do not move the player behind the open card', Math.hypot(behind.x - before.x, behind.z - before.z) < 0.01, Math.hypot(behind.x - before.x, behind.z - before.z).toFixed(3) + ' m');
  await page.keyboard.press('Space'); await page.keyboard.press('KeyE'); await page.keyboard.press('Enter');
  R('H6', 'Space / E / Enter do not restart or reopen the card', await overlay(page) && (await page.locator('#aNext').count()) === 1 && /Step 1/.test(await page.textContent('#card')));
  // keyboard-only operation of the card
  const f0 = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id);
  await page.keyboard.press('Tab'); const f1 = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id);
  R('L4', 'Tab moves keyboard focus inside the card', f0 !== f1, 'focus before Tab: ' + f0 + ', after: ' + f1);
  await page.focus('.spotdot[data-s="0"]'); await page.keyboard.press('Enter'); await page.keyboard.press('Space');
  const kbPlaced = await page.evaluate(() => !!document.querySelector('.spotdot[data-s="0"]').dataset.done);
  R('L4', 'Keyboard (Enter/Space) can place a sensor on a focused spot', kbPlaced, 'spot 0 placed by keyboard: ' + kbPlaced);
  // M5: decoy then real spots, by mouse
  await page.click('.spotdot[data-s="3"]');
  R('M5', 'Decoy chest spot is refused with feedback', /isn't used/.test(await page.textContent('#a1note')) && !(await page.evaluate(() => document.querySelector('.spotdot[data-s="3"]').dataset.done)));
  R('M5', 'Next disabled before all 3 sensors', await page.isDisabled('#aNext'));
  for (const s of [0, 1, 2]) await page.click(`.spotdot[data-s="${s}"]`);
  R('M5', 'Right arm, left arm, left leg placed → Next enabled', !(await page.isDisabled('#aNext')));
  await shot(page, '08-ecg-step1-done');
  await page.focus('#aNext'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  const kbNext = /Step 2/.test(await page.textContent('#card'));
  R('L4', 'Keyboard Enter on the focused Next button advances', kbNext);
  if (!kbNext) await page.click('#aNext');
  R('ecg', 'Step 2: Next disabled while the trace records', await page.isDisabled('#aNext2'));
  await page.waitForTimeout(1200); await shot(page, '09-ecg-trace-recording');
  await page.waitForFunction(() => !document.getElementById('aNext2').disabled, null, { timeout: 8000 });
  await shot(page, '10-ecg-trace-done');
  const tr = await page.evaluate(() => { const c = document.getElementById('ecgcv'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let minY = 999, maxY = -1, cols = new Set(); for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 150 && d[i] < 80 && d[i + 2] < 80) { const k = i / 4, y = Math.floor(k / c.width), x = k % c.width; if (y > 18 && y < 92 && !(x > 290 && y > 84)) { /* skip the green 75 bpm text (bottom right) and the labels (top) */ minY = Math.min(minY, y); maxY = Math.max(maxY, y); cols.add(x); } } return { minY, maxY, cols: cols.size }; });
  R('H5', 'ECG trace: tallest deflection points UP from the baseline (y=60)', tr.minY < 30 && (60 - tr.minY) > 2 * (tr.maxY - 60), JSON.stringify(tr));
  await page.click('#aNext2');
  await page.click('[data-ok="0"]');
  R('ecg', 'Wrong answer: feedback, Finish stays disabled', await page.isDisabled('#aDone') && /Not quite/.test(await page.textContent('#a3note')));
  await page.click('[data-ok="1"]'); R('ecg', 'Right answer enables Finish', !(await page.isDisabled('#aDone')));
  await shot(page, '11-ecg-question');
  await page.click('#aDone'); await shot(page, '12-ecg-done'); await page.click('#aClose'); await page.waitForTimeout(150);
  const after = await pos(page);
  R('ecg', 'Returns to the same spot after finishing', Math.hypot(after.x - before.x, after.z - before.z) < 0.01, JSON.stringify({ before, after }));
  const saves = await page.evaluate(() => ({ demo: localStorage.getItem('littleDoctors.nesDemo.v1'), main: localStorage.getItem('littleDoctors.save.v3') }));
  R('saves', 'Demo progress in its own key; main save byte-identical', JSON.parse(saves.demo).ecg === true && saves.main === MAIN_SAVE, saves.demo);
  // Escape closes; focus returns to the view
  await page.keyboard.press('Space'); await page.waitForTimeout(150); const reopened = await overlay(page);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  R('L4', 'Escape closes the card and focus returns to the 3D view', reopened && !(await overlay(page)) && await page.evaluate(() => document.activeElement.id === 'view'));
  // return, Orthopedics, X-ray card
  q = await hold(page, 'KeyS', (q) => q.z >= 3, 8000); R('nav', 'Return from Cardiology', q.z > 1);
  await hold(page, 'KeyD', (q) => q.x >= 4.5, 8000); q = await hold(page, 'KeyW', (q) => q.z <= -5.0, 8000);
  R('nav', 'Orthopedics reachable', q.z < -1 && q.x > 1, JSON.stringify(q));
  await shot(page, '13-desktop-camhigh-orthopedics');
  await page.keyboard.press('Space'); await page.waitForTimeout(150);
  R('M6', 'X-ray viewer card opens in Orthopedics', await overlay(page) && /X-ray viewer/.test(await page.textContent('#card')));
  await shot(page, '14-xray-card'); await page.keyboard.press('Escape');
  await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '15-desktop-camclose-orthopedics'); await page.keyboard.press('KeyC');
  q = await hold(page, 'KeyS', (q) => q.z >= 3, 8000); R('nav', 'Return from Orthopedics', q.z > 1);
  // ===== H2: the v2 failure position (lobby back wall, camera swung to the far side) =====
  await faceNorth(page);
  await hold(page, 'KeyA', (q) => q.x <= -0.3, 6000);
  await hold(page, 'KeyW', () => false, 1500);
  const wp = await pos(page);
  for (let i = 0; i < 9; i++) await page.click('#bRotL');
  for (const m of ['high', 'close']) { if ((await cam(page)).mode !== m) await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '16-wall-test-camera-far-side-' + m); }
  for (let i = 0; i < 9; i++) await page.click('#bRotR');
  for (const m of ['high', 'close']) { if ((await cam(page)).mode !== m) await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '17-wall-test-camera-behind-' + m); }
  R('H2', 'Wall test position (screenshots 16/17 analysed separately)', null, JSON.stringify(wp));
  // in a room corner too
  await page.keyboard.press('KeyC'); // high
  await hold(page, 'KeyA', (q) => q.x <= -4.5, 6000); await hold(page, 'KeyW', (q) => q.z <= -7.3, 6000); await hold(page, 'KeyA', (q) => q.x <= -7.3, 4000);
  for (let i = 0; i < 9; i++) await page.click('#bRotL');
  for (const m of ['high', 'close']) { if ((await cam(page)).mode !== m) await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '18-corner-test-cardiology-' + m); }
  R('H2', 'Corner test position', null, JSON.stringify(await pos(page)));
  await ctx.close();

  // ===== keyboard-only start =====
  ({ ctx, page } = await open({ viewport: { width: 1280, height: 800 } }, 'kb-start', true));
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  const fs5 = await page.evaluate(() => document.activeElement.id || document.activeElement.className);
  await page.focus('#bStart'); await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await page.waitForTimeout(200);
  const started = await page.evaluate(() => document.getElementById('start').style.display === 'none');
  R('L4', 'Keyboard-only player can start (Enter/Space on START SHIFT)', started, 'start screen hidden after Enter/Space: ' + started + '; focus after 5 Tabs: ' + fs5);
  const vp = await page.evaluate(() => document.querySelector('meta[name=viewport]').content);
  R('L4', 'Viewport allows browser zoom', !/user-scalable=no|maximum-scale=1\b/.test(vp), vp);
  await ctx.close();

  // ===== reduced motion =====
  ({ ctx, page } = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, 'reduced'));
  const ry = []; await page.keyboard.down('KeyW'); for (let i = 0; i < 6; i++) { await page.waitForTimeout(60); ry.push(await page.evaluate(() => window.__NES_DEMO__.pos().z)); } await page.keyboard.up('KeyW');
  R('L4', 'Reduced motion: walking still works', Math.abs(ry[5] - ry[0]) > 0.3);
  await ctx.close();

  // ================= PHONES =================
  for (const [label, vp2] of [['phone-portrait', { width: 390, height: 844 }], ['phone-landscape', { width: 844, height: 390 }]]) {
    ({ ctx, page } = await open({ viewport: vp2, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, label));
    const s2 = await scale(page);
    R('H1', label + ': square pixels', Math.abs(s2.sx / s2.sy - 1) < 0.02, JSON.stringify(s2));
    await shot(page, '20-' + label + '-camhigh');
    const cdp = await ctx.newCDPSession(page);
    const j = await page.locator('#joy').boundingBox(); const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
    const t0 = await pos(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - i * 8 }] });
    await page.waitForTimeout(800);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(100);
    const t1 = await pos(page);
    R('touch', label + ': joystick moves the character', Math.hypot(t1.x - t0.x, t1.z - t0.z) > 1, JSON.stringify({ from: t0, to: t1 }));
    // L1: tap CAM immediately after the joystick gesture
    await page.tap('#bCam'); await page.waitForTimeout(150);
    R('L1', label + ': CAM tap right after a joystick move registers', (await cam(page)).mode === 'close');
    await shot(page, '21-' + label + '-camclose');
    // one-finger drag rotates; then tap right after
    const y0p = (await cam(page)).yaw, vx = vp2.width * 0.6, vy = vp2.height * 0.55;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: vx, y: vy }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: vx + i * 12, y: vy }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    R('touch', label + ': one-finger drag rotates', Math.abs((await cam(page)).yaw - y0p) > 0.5);
    await page.tap('#bCam'); await page.waitForTimeout(150);
    R('L1', label + ': CAM tap right after a drag registers', (await cam(page)).mode === 'high');
    // pinch
    const zp = (await cam(page)).zoom, yp = (await cam(page)).yaw;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: vx - 40, y: vy, id: 1 }, { x: vx + 40, y: vy, id: 2 }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: vx - 40 - i * 10, y: vy, id: 1 }, { x: vx + 40 + i * 10, y: vy, id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const zp2 = (await cam(page)).zoom, yp2 = (await cam(page)).yaw;
    R('M4', label + ': two-finger pinch zooms (and does not rotate)', zp2 !== zp && Math.abs(yp2 - yp) < 0.05, `zoom ${zp.toFixed(2)}→${zp2.toFixed(2)}, yaw change ${(yp2 - yp).toFixed(2)}`);
    await page.tap('#bMap'); await page.waitForTimeout(150);
    const lay = await page.evaluate(() => { const r = {}; ['topbar', 'map', 'joy', 'prompt', 'hint', 'bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps'].forEach((id) => { const e = document.getElementById(id), b = e.getBoundingClientRect(); r[id] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), shown: getComputedStyle(e).display !== 'none' }; }); return { r, vw: innerWidth, vh: innerHeight }; });
    const hit = (a, b) => a.shown && b.shown && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const small = ['bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps'].filter((k) => lay.r[k].h < 44 || lay.r[k].w < 44).map((k) => k + ' ' + lay.r[k].w + 'x' + lay.r[k].h);
    R('M3', label + ': HUD buttons ≥ 44×44', small.length === 0, small.join(', ') || 'min ' + Math.min(...['bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps'].map((k) => lay.r[k].h)) + ' px tall');
    R('M3', label + ': minimap clear of the buttons', !hit(lay.r.map, lay.r.topbar), JSON.stringify({ map: lay.r.map, topbar: lay.r.topbar }));
    R('M3', label + ': hint text clear of the buttons and joystick', !hit(lay.r.hint, lay.r.topbar) && !hit(lay.r.hint, lay.r.joy), JSON.stringify({ hint: lay.r.hint, topbar: lay.r.topbar }));
    const off = Object.keys(lay.r).filter((k) => lay.r[k].shown && (lay.r[k].x < 0 || lay.r[k].y < 0 || lay.r[k].x + lay.r[k].w > lay.vw || lay.r[k].y + lay.r[k].h > lay.vh));
    R('M3', label + ': nothing off screen', off.length === 0, off.join(', '));
    await shot(page, '22-' + label + '-hud-map');
    perfRows.push(await perf(page, label + ' CAM HIGH'));
    await page.tap('#bCam'); perfRows.push(await perf(page, label + ' CAM CLOSE'));
    await ctx.close();
  }
  // ===== ECG card on a phone, by touch =====
  ({ ctx, page } = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 'phone-ecg'));
  await hold(page, 'KeyA', (q) => q.x <= -4.5, 6000); await hold(page, 'KeyW', (q) => q.z <= -5.0, 8000);
  await page.tap('#view', { position: { x: 200, y: 400 } }); await page.waitForTimeout(250);
  R('touch', 'Phone: tapping the view next to the ECG opens it', await overlay(page));
  const sz = await page.evaluate(() => [...document.querySelectorAll('.spotdot')].map((s) => { const b = s.getBoundingClientRect(); return Math.round(b.width); }));
  R('M3', 'Phone: ECG sensor spots ≥ 44 px', sz.every((w) => w >= 44), 'spot sizes ' + sz.join(', ') + ' px');
  for (const s of [0, 1, 2]) await page.tap(`.spotdot[data-s="${s}"]`);
  R('touch', 'Phone: tapping the 3 spots enables Next', !(await page.isDisabled('#aNext')));
  await shot(page, '23-phone-portrait-ecg-card');
  await ctx.close();

  R('console', 'No CSP violations or page errors in any run', errors.length === 0, errors.slice(0, 4).join(' | '));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ commit: process.env.COMMIT || null, results, perf: perfRows, errors }, null, 1));
  await browser.close(); srv.close();
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(1); });
