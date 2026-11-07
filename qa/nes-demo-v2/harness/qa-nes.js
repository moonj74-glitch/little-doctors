'use strict';
// Independent QA of Vibe's nes-demo.html (LD NESv2). Served with the branch's _headers CSP. Real input only
// (keyboard, HUD buttons, mouse drag/wheel, CDP touch); window.__NES_DEMO__ is used only to READ position/camera.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(ROOT, 'nes-demo.html'));
const headers = {};
fs.readFileSync(path.join(ROOT, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const results = [];
const R = (id, pass, detail) => { results.push({ id, pass, detail }); console.log((pass === true ? 'PASS ' : pass === false ? 'FAIL ' : 'NOTE ') + id + (detail ? ' :: ' + detail : '')); };
const MAIN_SAVE = JSON.stringify({ schema: 5, playerName: 'Avery', introDone: true, stars: 3, completedCaseIds: ['noah-asthma'], stepsDone: { 'noah-asthma': [0, 1, 2, 3, 4] }, settings: { sound: false, readAloud: false } });

const GLSTATS = () => {
  const st = { calls: 0, verts: 0, frames: 0 }; window.__gl = st;
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue; const p = C.prototype;
    const da = p.drawArrays; p.drawArrays = function (m, f, c) { st.calls++; st.verts += c; return da.apply(this, arguments); };
    const de = p.drawElements; p.drawElements = function (m, c) { st.calls++; st.verts += c; return de.apply(this, arguments); };
  }
  const tick = () => { st.frames++; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  document.addEventListener('securitypolicyviolation', (e) => { (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI); });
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
  async function open(opts, label) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(GLSTATS);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(label + ': ' + e));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(label + ': ' + m.text()); });
    await page.goto(url);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('littleDoctors.save.v3', s); }, MAIN_SAVE);
    await page.reload();
    await page.waitForTimeout(800);
    return { ctx, page };
  }
  const pos = (p) => p.evaluate(() => window.__NES_DEMO__.pos());
  const cam = (p) => p.evaluate(() => window.__NES_DEMO__.cam());
  const shot = async (p, name) => { const f = path.join(OUT, name + '.png'); await p.screenshot({ path: f }); return f; };
  async function hold(p, key, cond, max) {
    await p.keyboard.down(key); const t0 = Date.now(); let q;
    while (Date.now() - t0 < (max || 6000)) { q = await pos(p); if (cond(q)) break; await p.waitForTimeout(30); }
    await p.keyboard.up(key); await p.waitForTimeout(120); return pos(p);
  }
  async function faceNorth(p) {           // rotate the camera with the HUD button until it sits behind the player looking north (-z)
    for (let i = 0; i < 40; i++) { const c = await cam(p); const y = Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw)); if (Math.abs(y) < 0.2) return c.yaw; await p.click('#bRotR'); }
    return (await cam(p)).yaw;
  }
  async function perf(p, label, ms) {
    const a = await p.evaluate(() => Object.assign({}, window.__gl)); await p.waitForTimeout(ms || 3000); const b = await p.evaluate(() => Object.assign({}, window.__gl));
    const f = b.frames - a.frames, o = { label, fps: +(f / ((ms || 3000) / 1000)).toFixed(1), callsPerFrame: +((b.calls - a.calls) / f).toFixed(1), vertsPerFrame: Math.round((b.verts - a.verts) / f), hookFps: await p.evaluate(() => window.__NES_DEMO__.fps()) };
    R('perf ' + label, null, JSON.stringify(o)); return o;
  }
  const perfRows = [];

  // ================= DESKTOP 1280x800 =================
  let { ctx, page } = await open({ viewport: { width: 1280, height: 800 } }, 'desktop');
  const cv = await page.evaluate(() => { const c = document.getElementById('view'), r = c.getBoundingClientRect(); return { bw: c.width, bh: c.height, cw: r.width, ch: r.height }; });
  R('WebGL canvas exists and has a 480x270 buffer', cv.bw === 480 && cv.bh === 270, JSON.stringify(cv));
  R('Canvas aspect matches buffer (no stretching) on desktop', Math.abs(cv.cw / cv.ch - 480 / 270) < 0.02, 'CSS ' + cv.cw + 'x' + cv.ch + ' aspect ' + (cv.cw / cv.ch).toFixed(2) + ' vs buffer 1.78');
  await shot(page, '00-desktop-start-screen');
  // pick the green scrubs on the start screen, then start
  await page.click('.swatch:nth-child(4)'); await page.click('#bStart'); await page.waitForTimeout(500);
  R('Start screen: shirt choice saved', JSON.parse(await page.evaluate(() => localStorage.getItem('littleDoctors.nesDemo.v1'))).shirt === '#00d800');
  await shot(page, '01-desktop-camhigh-start');
  const p0 = await pos(page), c0 = await cam(page);
  R('Starts in CAM HIGH', c0.mode === 'high', JSON.stringify(c0));
  // keyboard movement
  const kp = await hold(page, 'KeyW', () => false, 700);
  R('Keyboard W moves the character', Math.hypot(kp.x - p0.x, kp.z - p0.z) > 1, JSON.stringify({ from: p0, to: kp }));
  const ap = await hold(page, 'ArrowLeft', () => false, 500);
  R('Arrow key moves the character', Math.hypot(ap.x - kp.x, ap.z - kp.z) > 0.8);
  await shot(page, '02-desktop-camhigh-after-walk');
  // camera rotation through 360 with HUD buttons
  const y0 = (await cam(page)).yaw; for (let i = 0; i < 18; i++) await page.click('#bRotL');
  const y1 = (await cam(page)).yaw;
  R('◀ button rotates the camera; 18 presses turn ' + ((y1 - y0) * 180 / Math.PI).toFixed(0) + '°', y1 - y0 >= 2 * Math.PI - 0.01);
  for (const [i, d] of [[0, 0], [1, 90], [2, 180], [3, 270]].entries()) {
    const target = y0 + d[1] * Math.PI / 180; let c = await cam(page);
    while (c.yaw > target + 0.2) { await page.click('#bRotR'); c = await cam(page); }
    await shot(page, '03-desktop-camhigh-rotate-' + d[1]);
  }
  // drag rotation (mouse) on the canvas, away from the ECG machine
  const yd0 = (await cam(page)).yaw;
  await page.mouse.move(640, 400); await page.mouse.down(); await page.mouse.move(840, 400, { steps: 10 }); await page.mouse.up();
  R('Mouse drag on the view rotates the camera', Math.abs((await cam(page)).yaw - yd0) > 1, ((await cam(page)).yaw - yd0).toFixed(2) + ' rad');
  // zoom: buttons and wheel, with clamps
  const z0 = (await cam(page)).zoom; await page.click('#bZoomIn'); const z1 = (await cam(page)).zoom; await page.click('#bZoomOut'); await page.click('#bZoomOut'); const z2 = (await cam(page)).zoom;
  R('+ zooms in and − zooms out', z1 < z0 && z2 > z1, [z0, z1, z2].map((z) => z.toFixed(2)).join(' → '));
  for (let i = 0; i < 20; i++) await page.click('#bZoomIn'); const zmin = (await cam(page)).zoom; await shot(page, '04-desktop-camhigh-zoom-min');
  for (let i = 0; i < 20; i++) await page.click('#bZoomOut'); const zmax = (await cam(page)).zoom; await shot(page, '04-desktop-camhigh-zoom-max');
  await page.mouse.move(640, 400); await page.mouse.wheel(0, -500); const zw = (await cam(page)).zoom;
  R('Zoom clamps (0.55–1.7) and the mouse wheel zooms', Math.abs(zmin - 0.55) < 0.01 && Math.abs(zmax - 1.7) < 0.01 && zw < zmax, `min ${zmin.toFixed(2)} max ${zmax.toFixed(2)} wheel ${zw.toFixed(2)}`);
  for (let i = 0; i < 6; i++) await page.click('#bZoomIn');
  // camera switch preserves position (button and C key)
  const pb = await pos(page); await page.click('#bCam'); const ca = await cam(page), pa = await pos(page);
  R('CAM button switches to CLOSE and keeps the player position', ca.mode === 'close' && pa.x === pb.x && pa.z === pb.z && /CLOSE/.test(await page.textContent('#bCam')));
  await shot(page, '05-desktop-camclose');
  await page.keyboard.press('KeyC'); const cc = await cam(page);
  R('C key switches back to HIGH', cc.mode === 'high');
  await page.keyboard.press('KeyC');
  perfRows.push(await perf(page, 'desktop CAM CLOSE lobby'));
  await page.keyboard.press('KeyC');
  perfRows.push(await perf(page, 'desktop CAM HIGH lobby'));
  // minimap
  await page.click('#bMap'); await page.waitForTimeout(200);
  const mm = async () => page.evaluate(() => { const c = document.getElementById('map'), g = c.getContext('2d'), d = g.getImageData(0, 0, 120, 120).data; const find = (r, gg, b) => { let sx = 0, sy = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === r && d[i + 1] === gg && d[i + 2] === b) { const k = i / 4; sx += k % 120; sy += Math.floor(k / 120); n++; } return n ? { x: sx / n, y: sy / n, n } : null; }; return { me: find(248, 184, 0), ada: find(60, 188, 252) }; });
  const m1 = await mm(), pm1 = await pos(page);
  const exp = { x: (pm1.x + 8) * 7.5, y: (pm1.z + 8) * 6.7 };
  R('Minimap shows the player arrow at the player position', !!m1.me && Math.hypot(m1.me.x - exp.x, m1.me.y - exp.y) < 4, JSON.stringify({ arrow: m1.me, expected: exp }));
  await page.waitForTimeout(1500); const m2 = await mm();
  R('Dr. Ada (staff) moves: her minimap dot changes position over 1.5 s', !!m1.ada && !!m2.ada && Math.hypot(m1.ada.x - m2.ada.x, m1.ada.y - m2.ada.y) > 3, JSON.stringify({ t0: m1.ada, t1: m2.ada }));
  await shot(page, '06-desktop-minimap-on');

  // walk to Cardiology with real keys
  const yawN = await faceNorth(page);
  R('◀/▶ buttons can align the camera behind the player facing the rooms', Math.abs(Math.atan2(Math.sin(yawN), Math.cos(yawN))) < 0.2);
  await hold(page, 'KeyA', (q) => q.x <= -4.5, 6000);
  let q = await hold(page, 'KeyW', (q) => q.z <= 1.2, 6000);
  await shot(page, '07-desktop-camhigh-cardiology-door');
  q = await hold(page, 'KeyW', (q) => q.z <= -5.6, 6000);
  R('Cardiology reachable by walking (keyboard)', q.z < -1 && q.x < -1, JSON.stringify(q));
  const promptTxt = await page.evaluate(() => { const e = document.getElementById('prompt'); return getComputedStyle(e).display !== 'none' ? e.textContent : ''; });
  R('ECG prompt appears next to the machine', /ECG machine/.test(promptTxt), promptTxt);
  await shot(page, '08-desktop-camhigh-cardiology-ecg');
  await page.keyboard.press('KeyC'); await page.waitForTimeout(300); await shot(page, '09-desktop-camclose-cardiology-ecg'); await page.keyboard.press('KeyC');
  perfRows.push(await perf(page, 'desktop CAM HIGH cardiology'));

  // ===== ECG activity through its interface =====
  const before = await pos(page);
  await page.keyboard.press('KeyE'); await page.waitForTimeout(200);
  R('E opens the ECG activity', await page.evaluate(() => getComputedStyle(document.getElementById('overlay')).display === 'flex' && /ECG machine/.test(document.getElementById('card').textContent)));
  await shot(page, '10-ecg-step1');
  R('Step 1: "Next" is disabled before the stickers are placed', await page.isDisabled('#aNext'));
  // keyboard bug probes: Space on a focused overlay button, and arrow keys while the overlay is open
  await page.click('.spot[data-s="0"]');
  const placed1 = await page.locator('.spot.done').count();
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(600); await page.keyboard.up('ArrowDown');
  const behind = await pos(page);
  R('Player does not move behind the open activity (arrow keys)', Math.hypot(behind.x - before.x, behind.z - before.z) < 0.05, 'moved ' + Math.hypot(behind.x - before.x, behind.z - before.z).toFixed(2) + ' m while the card was open');
  // (walk back to the machine if the arrow key moved us away, so the activity stays reachable)
  if (Math.hypot(behind.x - before.x, behind.z - before.z) > 0.05) { await page.keyboard.down('ArrowUp'); await page.waitForTimeout(600); await page.keyboard.up('ArrowUp'); }
  await page.focus('.spot[data-s="1"]'); await page.keyboard.press('Space'); await page.waitForTimeout(100);
  const afterSpace = await page.locator('.spot.done').count();
  R('Space on a sticker spot places it (keyboard) without restarting the activity', afterSpace === placed1 + 1, `placed before ${placed1}, after Space ${afterSpace}`);
  // finish placing whatever is left, by mouse
  for (const s of [0, 1, 2]) { const d = await page.locator(`.spot[data-s="${s}"]`).getAttribute('class'); if (!/done/.test(d)) await page.click(`.spot[data-s="${s}"]`); }
  R('Placing all 3 stickers enables Next', !(await page.isDisabled('#aNext')));
  R('Sticker spots are unlabeled and accept any order (no wrong placement possible)', null, await page.evaluate(() => [...document.querySelectorAll('.spot')].map((s) => s.getAttribute('aria-label')).join(', ')));
  await shot(page, '11-ecg-step1-done');
  // pressing E while the card is open
  await page.keyboard.press('KeyE'); await page.waitForTimeout(150);
  R('Pressing E inside the open activity does not reset progress', await page.locator('.spot.done').count() === 3 && !(await page.isDisabled('#aNext')), 'done spots after E: ' + (await page.locator('.spot.done').count()));
  for (const s of [0, 1, 2]) { const d = await page.locator(`.spot[data-s="${s}"]`).getAttribute('class'); if (!/done/.test(d)) await page.click(`.spot[data-s="${s}"]`); }
  await page.click('#aNext');
  R('Step 2: Next is disabled while the trace records', await page.isDisabled('#aNext2'));
  await page.waitForTimeout(1500); await shot(page, '12-ecg-trace-recording');
  await page.waitForFunction(() => !document.getElementById('aNext2').disabled, null, { timeout: 8000 });
  await shot(page, '13-ecg-trace-done');
  const trace = await page.evaluate(() => { const c = document.getElementById('ecgcv'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let minY = 999, maxY = -1, cols = new Set(); for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 150 && d[i] < 80) { const k = i / 4, y = Math.floor(k / c.width); if (y > 26) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); cols.add(k % c.width); } } return { minY, maxY, cols: cols.size, w: c.width }; });
  R('ECG waveform is drawn across the strip with a tall spike', trace.cols > trace.w * 0.9 && trace.maxY - trace.minY > 40, JSON.stringify(trace));
  await page.click('#aNext2');
  R('Step 3: Finish disabled before answering', await page.isDisabled('#aDone'));
  await page.click('[data-ok="0"]');
  R('Wrong answer gives feedback and keeps Finish disabled', await page.isDisabled('#aDone') && /Not quite/.test(await page.textContent('#a3note')));
  await shot(page, '14-ecg-question-wrong');
  await page.click('[data-ok="1"]');
  R('Right answer enables Finish', !(await page.isDisabled('#aDone')));
  await page.click('#aDone'); await shot(page, '15-ecg-done');
  await page.click('#aClose'); await page.waitForTimeout(200);
  const after = await pos(page);
  R('Closing returns to the hospital at the same spot', Math.hypot(after.x - before.x, after.z - before.z) < 0.05, JSON.stringify({ before, after }));
  const saves = await page.evaluate(() => ({ demo: localStorage.getItem('littleDoctors.nesDemo.v1'), main: localStorage.getItem('littleDoctors.save.v3') }));
  R('Demo progress saved in its own key (ecg:true)', JSON.parse(saves.demo).ecg === true, saves.demo);
  R('Main game save (littleDoctors.save.v3) unchanged by the demo', saves.main === MAIN_SAVE);
  R('Prompt changes to "replay" after completion', /replay/.test(await page.textContent('#prompt')));
  // canvas tap near the machine
  await page.mouse.click(300, 300); await page.waitForTimeout(150);
  const tapOpened = await page.evaluate(() => getComputedStyle(document.getElementById('overlay')).display === 'flex');
  R('Tapping the 3D view next to the machine opens the activity (tap-to-use)', tapOpened, 'note: any tap or drag-start on the view near the machine opens it');
  if (tapOpened) await page.click('#aBack');

  // return from Cardiology to the lobby
  q = await hold(page, 'KeyS', (q) => q.z >= 3, 8000);
  R('Return from Cardiology to the lobby', q.z > 1, JSON.stringify(q));
  // Orthopedics
  await hold(page, 'KeyD', (q) => q.x >= 4.5, 8000);
  q = await hold(page, 'KeyW', (q) => q.z <= -4, 8000);
  R('Orthopedics reachable by walking (keyboard)', q.z < -1 && q.x > 1, JSON.stringify(q));
  await shot(page, '16-desktop-camhigh-orthopedics');
  await page.keyboard.press('KeyC'); await page.waitForTimeout(300); await shot(page, '17-desktop-camclose-orthopedics'); await page.keyboard.press('KeyC');
  R('Orthopedics has an activity to use', /machine|X-ray/i.test(await page.evaluate(() => { const e = document.getElementById('prompt'); return getComputedStyle(e).display !== 'none' ? e.textContent : ''; })) , 'no prompt near the X-ray cart: Orthopedics has no interaction');
  q = await hold(page, 'KeyS', (q) => q.z >= 3, 8000);
  R('Return from Orthopedics to the lobby', q.z > 1, JSON.stringify(q));
  // walls vs camera: stand against the lobby back wall, camera on the room side
  await hold(page, 'KeyA', (q) => q.x <= 0, 6000);
  await hold(page, 'KeyW', () => false, 1500);
  for (const m of ['high', 'close']) { if ((await cam(page)).mode !== m) await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '18-desktop-wall-behind-camera-' + m); }
  const wp = await pos(page);
  for (let i = 0; i < 9; i++) await page.click('#bRotL');
  for (const m of ['high', 'close']) { if ((await cam(page)).mode !== m) await page.keyboard.press('KeyC'); await page.waitForTimeout(250); await shot(page, '19-desktop-wall-camera-facing-wall-' + m); }
  R('Wall-camera test position (back wall of lobby)', null, JSON.stringify(wp));
  await ctx.close();

  // ================= PHONE PORTRAIT (iPhone 14 size, emulated) and LANDSCAPE =================
  for (const [label, vp] of [['phone-portrait', { width: 390, height: 844 }], ['phone-landscape', { width: 844, height: 390 }]]) {
    ({ ctx, page } = await open({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, label));
    await shot(page, '20-' + label + '-start');
    await page.tap('.swatch:nth-child(4)'); await page.tap('#bStart'); await page.waitForTimeout(400);
    const box = await page.evaluate(() => { const c = document.getElementById('view').getBoundingClientRect(); return { w: c.width, h: c.height }; });
    R(label + ': picture aspect (buffer 1.78 is stretched to the screen)', Math.abs(box.w / box.h - 1.78) < 0.05, 'screen aspect ' + (box.w / box.h).toFixed(2) + ' → horizontal scale ' + (box.w / 480).toFixed(2) + ', vertical scale ' + (box.h / 270).toFixed(2));
    await shot(page, '21-' + label + '-camhigh');
    // touch joystick via CDP touch events
    const cdp = await ctx.newCDPSession(page);
    const j = await page.locator('#joy').boundingBox(); const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
    const t0 = await pos(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - i * 8 }] });
    await page.waitForTimeout(900);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(150);
    const t1 = await pos(page);
    R(label + ': touch joystick moves the character', Math.hypot(t1.x - t0.x, t1.z - t0.z) > 1, JSON.stringify({ from: t0, to: t1 }));
    const t2 = await pos(page); await page.waitForTimeout(400); const t3 = await pos(page);
    R(label + ': character stops when the finger lifts', Math.hypot(t3.x - t2.x, t3.z - t2.z) < 0.01);
    // touch drag on the view rotates the camera
    const y0 = (await cam(page)).yaw, vx = vp.width * 0.6, vy = vp.height * 0.45;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: vx, y: vy }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: vx + i * 15, y: vy }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    R(label + ': one-finger drag on the view rotates the camera', Math.abs((await cam(page)).yaw - y0) > 0.5, ((await cam(page)).yaw - y0).toFixed(2) + ' rad');
    // HUD buttons by tap
    await page.tap('#bCam'); const cm = await cam(page);
    R(label + ': tapping CAM switches to CLOSE', cm.mode === 'close');
    await page.waitForTimeout(300); await shot(page, '22-' + label + '-camclose');
    await page.tap('#bMap'); await page.waitForTimeout(200); await shot(page, '23-' + label + '-map');
    // HUD layout: overlaps, off-screen, touch target sizes
    const lay = await page.evaluate(() => {
      const ids = ['topbar', 'map', 'joy', 'prompt', 'hint', 'bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps'];
      const r = {}; ids.forEach((id) => { const e = document.getElementById(id); const b = e.getBoundingClientRect(); r[id] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), shown: getComputedStyle(e).display !== 'none' }; });
      return { r, vw: innerWidth, vh: innerHeight };
    });
    const hit = (a, b) => a.shown && b.shown && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const small = ['bCam', 'bRotL', 'bRotR', 'bZoomOut', 'bZoomIn', 'bMap', 'bFps'].filter((k) => lay.r[k].h < 44 || lay.r[k].w < 44).map((k) => k + ' ' + lay.r[k].w + 'x' + lay.r[k].h);
    R(label + ': HUD buttons at least 44×44 px (Apple guideline)', small.length === 0, small.join(', '));
    R(label + ': minimap does not overlap the top buttons', !hit(lay.r.map, lay.r.topbar), JSON.stringify({ map: lay.r.map, topbar: lay.r.topbar }));
    R(label + ': hint text does not overlap the joystick', !hit(lay.r.hint, lay.r.joy), JSON.stringify({ hint: lay.r.hint, joy: lay.r.joy }));
    const off = Object.keys(lay.r).filter((k) => lay.r[k].shown && (lay.r[k].x < 0 || lay.r[k].y < 0 || lay.r[k].x + lay.r[k].w > lay.vw || lay.r[k].y + lay.r[k].h > lay.vh));
    R(label + ': no HUD element off screen', off.length === 0, off.join(', '));
    perfRows.push(await perf(page, label + ' CAM CLOSE'));
    await page.tap('#bCam'); perfRows.push(await perf(page, label + ' CAM HIGH'));
    // ECG on the phone: walk with the joystick toward Cardiology is long; open the card layout check instead via walking with keys
    await ctx.close();
  }

  // ===== ECG card layout on a phone =====
  ({ ctx, page } = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 'phone-ecg'));
  await page.tap('#bStart'); await page.waitForTimeout(300);
  await faceNorth(page);
  await hold(page, 'KeyA', (q) => q.x <= -4.5, 6000); await hold(page, 'KeyW', (q) => q.z <= -5.6, 8000);
  await page.tap('#prompt').catch(() => {});
  await page.keyboard.press('KeyE'); await page.waitForTimeout(200);
  await shot(page, '24-phone-portrait-ecg-card');
  const card = await page.evaluate(() => { const b = document.getElementById('card').getBoundingClientRect(), s = document.querySelector('.spot').getBoundingClientRect(); return { cardW: Math.round(b.width), spot: Math.round(s.width) + 'x' + Math.round(s.height) }; });
  R('Phone: ECG sticker spots are large enough to tap (≥44 px)', parseInt(card.spot) >= 44, JSON.stringify(card));
  await ctx.close();

  R('No CSP violations or page errors in any run', errors.length === 0, errors.slice(0, 5).join(' | '));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ results, perf: perfRows, errors }, null, 1));
  await browser.close(); srv.close();
})().catch((e) => { console.error('HARNESS ERROR', e); process.exit(1); });
