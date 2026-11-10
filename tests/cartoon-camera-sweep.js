'use strict';
// Geometric camera sweep for cartoon-demo.html (LD NESv14; v16 adds the Respiratory and Dentistry wings; v17 the upper floors). Headless Chromium via Playwright, served with the _headers CSP.
// The page's requestAnimationFrame is a fixed 60 fps clock; each view gets 45 frames (0.75 s) to settle before it is judged.
// Places x cameras (HIGH, CLOSE) x zooms x 8 angles, on desktop (16:10), phone portrait and phone landscape proportions.
// Judged from the scene itself (the build's read-only frame() hook), not from colours:
//   hidden    = no line of sight from the camera to the player's head nor to the middle of the body   -> FAIL
//   offscreen = the head is outside the picture                                                       -> FAIL
//   offcentre = the head is more than 60% of the way from the centre to an edge                        -> FAIL
//   small     = the player is less than 9% of the picture height (reported; expected when zoomed out)
// Not Safari, not a phone, not a real GPU.   node tests/cartoon-camera-sweep.js
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const PLACES = { 'lobby back wall': [0, 0.45], 'Cardiology doorway': [-4.5, 0.0], 'Cardiology corner': [-7.45, -7.45],
  'Cardiology inner wall': [-1.35, -4], 'lobby front corner': [-7.45, 8.4], 'Orthopedics corner': [7.45, -7.45], 'Orthopedics doorway': [4.5, 0.0],
  // v16: the new wings
  'Respiratory doorway': [-8.0, 7.45], 'Respiratory corner': [-13.55, 3.5], 'Dentistry doorway': [8.0, 3.0], 'Dentistry corner': [13.55, 0.45],
  // v17: Floors 2 and 3 (lift, doorways, corners)
  'Floor 2 lift': [46.6, 7.0], 'ENT doorway (F2)': [35.5, 0.0], 'Dermatology doorway (F2)': [32.0, 7.45], 'Neurology corner (F2)': [53.55, 0.45],
  'Floor 3 lift': [86.6, 7.0], 'Kidney doorway (F3)': [84.5, 0.0], 'Immunology corner (F3)': [66.45, 3.5], 'Endocrinology doorway (F3)': [88.0, 3.0] };
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const rows = [], errors = [];
  try {
    for (const [view, vp, zooms, places] of [['desktop', { width: 320, height: 200 }, [1, 1.6], Object.keys(PLACES)],
      ['phone portrait', { width: 195, height: 422 }, [1], ['Cardiology doorway', 'Cardiology corner', 'Cardiology inner wall', 'Orthopedics doorway', 'Respiratory doorway', 'Dentistry corner', 'Floor 2 lift', 'ENT doorway (F2)', 'Immunology corner (F3)']],
      ['phone landscape', { width: 422, height: 195 }, [1], ['Cardiology doorway', 'Cardiology corner', 'Cardiology inner wall', 'Orthopedics doorway', 'Respiratory doorway', 'Dentistry corner', 'Floor 2 lift', 'ENT doorway (F2)', 'Immunology corner (F3)']]]) {
      const p = await browser.newPage({ viewport: vp });
      p.on('pageerror', (e) => errors.push(String(e)));
      await p.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
        window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
      await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => window.__NES_DEMO__);
      await p.evaluate(() => __pump(2)); await p.click('#bStart'); await p.evaluate(() => __pump(20));
      for (const place of places) for (const mode of ['high', 'close']) for (const zoom of zooms) for (let a = 0; a < 8; a++) {
        const r = await p.evaluate(([x, z, mode, yaw, zoom]) => { __NES_DEMO__.teleport(x, z); __NES_DEMO__.setCam(mode, yaw, zoom); __pump(45); return __NES_DEMO__.frame(); }, [...PLACES[place], mode, a * Math.PI / 4, zoom]);
        const v = [];
        if (!r.losHead && !r.losBody) v.push('hidden');
        if (r.behind || Math.abs(r.hx) > 1 || Math.abs(r.hy) > 1) v.push('offscreen');
        if (Math.abs(r.hx) > 0.6 || Math.abs(r.hy) > 0.6) v.push('offcentre');
        if (r.h < 0.09) v.push('small');
        rows.push({ view, place, mode, zoom, angle: a * 45, verdict: v.join('+') || 'OK', hx: +r.hx.toFixed(2), hy: +r.hy.toFixed(2), size: +r.h.toFixed(3) });
      }
      await p.close();
    }
  } finally { await browser.close(); srv.close(); }
  const bad = rows.filter((r) => /hidden|offscreen|offcentre/.test(r.verdict));
  const small = rows.filter((r) => r.verdict === 'small');
  bad.forEach((r) => console.log('FAIL  ' + r.view + ' · ' + r.place + ' · ' + r.mode + ' zoom ' + r.zoom + ' · ' + r.angle + '° :: ' + r.verdict + ' (head at ' + r.hx + ', ' + r.hy + '; size ' + r.size + ')'));
  console.log('Small (reported, not failed): ' + small.length + ' views, ' + small.filter((r) => r.zoom > 1).length + ' of them zoomed out');
  if (errors.length) console.log('FAIL  page errors: ' + errors.join(' | '));
  console.log(`${rows.length - bad.length}/${rows.length} camera views keep the player visible, on screen and near the centre (Chromium, fixed 60 fps clock). Real phones and Safari are separate.`);
  process.exit(bad.length || errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
