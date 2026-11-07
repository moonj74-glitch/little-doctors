// The five milestone screenshots (+ portrait), from the running cartoon build, served with the _headers CSP.
const { chromium } = require('playwright'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(ROOT, 'cartoon-demo.html')); const headers = {};
fs.readFileSync(path.join(ROOT, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const url = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html?fixedres';
  const b = await chromium.launch(); const errors = [];
  async function open(opts) { const ctx = await b.newContext(opts); const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return { ctx, p }; }
  const pos = (p) => p.evaluate(() => window.__NES_DEMO__.pos());
  const hold = async (p, k, cond, ms) => { await p.keyboard.down(k); const t0 = Date.now(); while (Date.now() - t0 < (ms || 5000)) { if (cond(await pos(p))) break; await p.waitForTimeout(30); } await p.keyboard.up(k); await p.waitForTimeout(150); };
  let { ctx, p } = await open({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await p.screenshot({ path: OUT + '/00-start-screen.png' });
  await p.click('.swatch:nth-child(4)'); await p.click('#bStart'); await p.waitForTimeout(600);
  await p.screenshot({ path: OUT + '/01-high-follow-lobby.png' });
  await p.keyboard.press('KeyC'); await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/02-close-follow-player.png' });
  for (let i = 0; i < 9; i++) await p.click('#bRotL'); for (let i = 0; i < 8; i++) await p.keyboard.press('Equal'); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + '/03-player-closer-view.png' });
  for (let i = 0; i < 9; i++) await p.click('#bRotR'); for (let i = 0; i < 8; i++) await p.keyboard.press('Minus');
  // receptionist and counter: walk in front of the counter, turn the camera to face it
  await hold(p, 'KeyD', (q) => q.x >= 3.2); await hold(p, 'KeyS', (q) => q.z >= 6.4);
  for (let i = 0; i < 9; i++) await p.click('#bRotL'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + '/04-receptionist-and-counter.png' });
  await p.keyboard.press('KeyC'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/04b-reception-high.png' }); await p.keyboard.press('KeyC');
  // a department: Cardiology with the ECG cart
  await p.keyboard.press('KeyC'); for (let i = 0; i < 9; i++) await p.click('#bRotR');
  await hold(p, 'KeyW', (q) => q.z <= 2.2, 6000); await hold(p, 'KeyA', (q) => q.x <= -4.5, 7000); await hold(p, 'KeyW', (q) => q.z <= -4.6, 7000);
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/06-cardiology-ecg-high.png' });
  await p.keyboard.press('KeyC'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/07-cardiology-ecg-close.png' });
  await p.keyboard.press('Space'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/08-ecg-card.png' });
  await ctx.close();
  for (const [name, vp] of [['landscape', { width: 844, height: 390 }], ['portrait', { width: 390, height: 844 }]]) {
    ({ ctx, p } = await open({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true }));
    await p.tap('.swatch:nth-child(4)'); await p.tap('#bStart'); await p.waitForTimeout(9000);   // the help line fades after 8 s
    await p.screenshot({ path: OUT + `/05-phone-${name}-high.png` });
    await p.tap('#bCam'); await p.waitForTimeout(400); await p.screenshot({ path: OUT + `/05-phone-${name}-close.png` });
    await ctx.close();
  }
  console.log('screenshots done; errors:', errors.length ? errors.slice(0, 3) : 'none');
  await b.close(); srv.close();
})();
