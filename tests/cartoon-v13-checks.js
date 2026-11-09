'use strict';
// Browser checks for the v13 polish of cartoon-demo.html (headless Chromium via Playwright), served with the exact
// _headers Content-Security-Policy. The page's requestAnimationFrame is replaced by a fixed 60 fps clock, so camera and
// movement results are the same on every machine. Not Safari, not a phone, not a real GPU.
//   node tests/cartoon-v13-checks.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(viewport) {
    const page = await browser.newPage({ viewport: viewport || { width: 900, height: 600 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(() => {
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { const L = []; for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); const d = window.__NES_DEMO__; if (d && d.camState) L.push({ c: d.camState(), p: d.pos(), a: d.roamer() }); } return L; };
    });
    await page.goto(url);
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    await page.click('#bStart');
    await page.evaluate(() => __pump(20));
    return page;
  }
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  const key = (p, type, code) => p.evaluate(([type, code]) => window.dispatchEvent(new KeyboardEvent(type, { code })), [type, code]);
  async function hold(p, code, n) { await key(p, 'keydown', code); const L = await pump(p, n); await key(p, 'keyup', code); return L.concat(await pump(p, 8)); }
  try {
    const p = await open();
    // 1. Camera: the same walk as the v13 measurement (doorways, the wall shared with the lobby, a full rotation)
    let all = [];
    for (const [k, n] of [['KeyW', 50], ['KeyA', 85], ['KeyW', 140], ['KeyA', 55], ['KeyS', 60], ['KeyD', 160], ['KeyS', 30], ['KeyW', 30], ['KeyD', 120], ['KeyW', 120], ['KeyS', 150]]) all = all.concat(await hold(p, k, n));
    for (let r = 0; r < 26; r++) { await key(p, 'keydown', 'KeyQ'); all = all.concat(await pump(p, 6)); await key(p, 'keyup', 'KeyQ'); }
    const jumps = []; for (let i = 1; i < all.length; i++) { const a = all[i - 1].c, b = all[i].c; jumps.push(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)); }
    const sorted = [...jumps].sort((a, b) => a - b), big = jumps.filter((j) => j > 1).length, p99 = sorted[Math.floor(sorted.length * 0.99)];
    check('Camera glides: at most 5 one-frame jumps over 1 m on the doorway walk (deliberate cuts when a wall comes between camera and player; approved build on a comparable walk: 22)', big <= 5, big + ' jumps, 99th percentile ' + p99.toFixed(2) + ' m');
    check('Camera glides: 99% of frames move the camera less than 1 m (approved build: 3.7 m)', p99 < 1, p99.toFixed(3) + ' m');
    check('Q turns the view (26 short presses)', Math.abs(all[all.length - 1].c.yawView) > 2.5, 'view yaw ' + all[all.length - 1].c.yawView.toFixed(2));
    await key(p, 'keydown', 'KeyE'); const held = await pump(p, 60); await key(p, 'keyup', 'KeyE');
    const yawSteps = []; for (let i = 1; i < held.length; i++) yawSteps.push(Math.abs(held[i].c.yawView - held[i - 1].c.yawView));
    check('Holding E keeps turning smoothly (no step bigger than 0.06 rad a frame)', Math.abs(held[held.length - 1].c.yawView - held[0].c.yawView) > 1 && Math.max(...yawSteps) < 0.06, 'turned ' + Math.abs(held[held.length - 1].c.yawView - held[0].c.yawView).toFixed(2) + ' rad, largest step ' + Math.max(...yawSteps).toFixed(3));
    // 2. A drag that starts next to the ECG rotates the view and does not open the card; a tap opens it
    await p.evaluate(() => __NES_DEMO__.teleport(-4.5, -5.0)); await pump(p, 10);
    check('Next to the ECG, the machine is in reach', (await p.evaluate(() => __NES_DEMO__.near())) === 'ecg');
    await p.mouse.move(450, 300); await p.mouse.down(); await p.mouse.move(560, 300, { steps: 6 }); await p.mouse.up(); await pump(p, 4);
    check('A drag starting next to the machine does not open its card (it used to)', (await p.evaluate(() => getComputedStyle(document.getElementById('overlay')).display)) === 'none');
    await p.mouse.click(450, 300); await pump(p, 4);
    check('A tap next to the machine opens its card', (await p.evaluate(() => getComputedStyle(document.getElementById('overlay')).display)) === 'flex');
    await p.keyboard.press('Escape'); await pump(p, 4);
    // 3. Walking straight at the edge of a door post slides through the doorway
    await p.evaluate(() => { __NES_DEMO__.teleport(-3.7, 1.6); __NES_DEMO__.setCam('high', 0, 1); }); await pump(p, 4);
    await hold(p, 'KeyW', 90);
    let q = await p.evaluate(() => __NES_DEMO__.pos());
    check('Walking straight at the edge of the Cardiology door post gets you through (it used to stop you)', q.z < -0.5, 'x ' + q.x.toFixed(2) + ' z ' + q.z.toFixed(2));
    // 4. Walls and posts are solid at their drawn thickness
    await p.evaluate(() => __NES_DEMO__.teleport(-6.5, 2.0)); await pump(p, 4);
    await hold(p, 'KeyW', 90);
    q = await p.evaluate(() => __NES_DEMO__.pos());
    check('The lobby back wall stops you at its drawn surface (no sinking into it)', q.z >= 0.125 + 0.27, 'z ' + q.z.toFixed(3));
    await p.evaluate(() => __NES_DEMO__.teleport(-5.3, 1.2)); await pump(p, 4);
    await hold(p, 'KeyW', 40);
    q = await p.evaluate(() => __NES_DEMO__.pos());
    check('A coloured door post is solid', !(q.x > -5.45 - 0.13 - 0.27 && q.x < -5.45 + 0.13 + 0.27 && q.z < 0.21 + 0.27 && q.z > -0.21 - 0.27) || q.x > -5.05, 'x ' + q.x.toFixed(2) + ' z ' + q.z.toFixed(2));
    // 5. Dr. Ada: never inside the reception counter on a whole loop; stops for the player
    await p.evaluate(() => __NES_DEMO__.teleport(-7.0, 9.3)); await pump(p, 4);
    const loop = await pump(p, 60 * 30);
    const inside = loop.filter((s) => s.a.x > 2.9 - 0.3 && s.a.x < 6.3 + 0.3 && s.a.z > 7.6 - 0.3 && s.a.z < 8.8 + 0.3).length;
    check('Dr. Ada walks round the reception counter, never through it (30 s of her patrol)', inside === 0, inside + ' of ' + loop.length + ' frames inside');
    // stand on her path (the long side of her patrol) and let her come past
    await p.evaluate(() => __NES_DEMO__.teleport(0, 5.2)); const pass = await pump(p, 60 * 22);   // v15: her patrol's long side is now z 5.2 (the front of the lobby is the patients' path)
    const closest = Math.min(...pass.map((s) => Math.hypot(s.a.x - s.p.x, s.a.z - s.p.z)));
    let moved = 0; for (let i = 1; i < pass.length; i++) moved += Math.hypot(pass[i].a.x - pass[i - 1].a.x, pass[i].a.z - pass[i - 1].a.z);   // v15: distance walked (a full loop ends near where it started)
    check('Dr. Ada steps round a player standing on her path, and keeps walking', closest > 0.5 && moved > 3, 'closest ' + closest.toFixed(2) + ' m, moved ' + moved.toFixed(1) + ' m');
    // 6. Keys never stick after the window loses focus
    await p.evaluate(() => __NES_DEMO__.teleport(0, 5)); await pump(p, 4);
    await key(p, 'keydown', 'KeyW'); await pump(p, 10);
    await p.evaluate(() => window.dispatchEvent(new Event('blur')));
    const before = await p.evaluate(() => __NES_DEMO__.pos()); await pump(p, 60); const after = await p.evaluate(() => __NES_DEMO__.pos());
    check('A key held when the window loses focus does not keep walking', Math.hypot(after.x - before.x, after.z - before.z) < 0.2, (Math.hypot(after.x - before.x, after.z - before.z)).toFixed(2) + ' m after blur');
    // 7. The use prompt is written only when it changes (it is a live region)
    await p.evaluate(() => { __NES_DEMO__.teleport(-4.5, -5.0); window.__muts = 0; new MutationObserver((m) => { window.__muts += m.length; }).observe(document.getElementById('prompt'), { childList: true, characterData: true, subtree: true }); });
    await pump(p, 120);
    check('The "use" prompt is not rewritten every frame', (await p.evaluate(() => window.__muts)) <= 2, (await p.evaluate(() => window.__muts)) + ' changes in 120 frames');
    // 8. Joystick dead zone on a phone-sized touch screen
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    ph.on('pageerror', (e) => errors.push(String(e)));
    await ph.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
    await ph.goto(url, { timeout: 90000 }); await ph.waitForFunction(() => window.__NES_DEMO__); await ph.evaluate(() => __pump(2)); await ph.tap('#bStart'); await ph.evaluate(() => __pump(20));
    const jb = await ph.locator('#joy').boundingBox(), cx = jb.x + jb.width / 2, cy = jb.y + jb.height / 2;
    const p0 = await ph.evaluate(() => __NES_DEMO__.pos());
    await ph.locator('#joy').dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', clientX: cx + 5, clientY: cy - 5, isPrimary: true });
    await ph.evaluate(() => __pump(40));
    const p1 = await ph.evaluate(() => __NES_DEMO__.pos());
    check('Phone: a tiny thumb wobble on the joystick does not walk', Math.hypot(p1.x - p0.x, p1.z - p0.z) < 0.01);
    await ph.locator('#joy').dispatchEvent('pointermove', { pointerId: 7, pointerType: 'touch', clientX: cx, clientY: cy - 55, isPrimary: true });
    await ph.evaluate(() => __pump(40));
    const p2 = await ph.evaluate(() => __NES_DEMO__.pos());
    check('Phone: pushing the joystick walks', Math.hypot(p2.x - p1.x, p2.z - p1.z) > 0.5, Math.hypot(p2.x - p1.x, p2.z - p1.z).toFixed(2) + ' m');
    await ph.locator('#joy').dispatchEvent('pointerup', { pointerId: 7, pointerType: 'touch', clientX: cx, clientY: cy - 55, isPrimary: true });
    check('Phone: no sideways scrolling', await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    // 9. Clean run
    const blocked = csp.concat(await p.evaluate(() => window.__csp || []));
    check('No Content-Security-Policy violations', blocked.length === 0, blocked.join(' | '));
    check('No page errors', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} cartoon v13 checks passed (Chromium, fixed 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
