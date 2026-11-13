'use strict';
// v17 (git e227bc1) vs v18 (this folder): draw calls and triangles at the same seed, time and views (fixed clock).
//   node qa/cartoon-v18/perf-v17-v18.js   (headless Chromium + SwiftShader: counts only, no frame rates)
const fs = require('node:fs'), http = require('node:http');
const { chromium, devices } = require('playwright');
const root = require('node:path').join(__dirname, '..', '..');
const builds = { v17: require('node:child_process').execSync('git show e227bc1:cartoon-demo.html', { cwd: root, maxBuffer: 64 << 20 }), v18: fs.readFileSync(root + '/cartoon-demo.html') };
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(builds[q.url.includes('v17') ? 'v17' : 'v18']); });
  await new Promise((res) => srv.listen(0, '127.0.0.1', res));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const dev of ['desktop', 'iPhone 13']) for (const v of ['v17', 'v18']) {
    const ctx = await b.newContext(dev === 'desktop' ? { viewport: { width: 1280, height: 720 } } : Object.assign({}, devices[dev]));
    await ctx.addInitScript(() => { localStorage.setItem('littleDoctors.cartoonDemo.v1', '{"welcomed":1}'); let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
    const p = await ctx.newPage(); await p.goto('http://127.0.0.1:' + srv.address().port + '/' + v + '?seed=9'); await p.waitForFunction(() => window.__NES_DEMO__);
    await p.evaluate(() => __pump(2)); await p.uncheck('#sndOn'); await p.click('#bStart'); await p.evaluate(() => __pump(20));
    const H = (f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
    const out = {};
    for (const [name, x, z] of [['lobby', 0, 5.2], ['reception', 4.6, 6.6], ['cardiology', -4.5, -3.5], ['floor2 hall', 40, 5.2]]) {
      let calls = 0, tris = 0, n = 0;
      await H('teleport', [x, z]); await H('setCam', ['high', 0, 1]);
      for (let i = 0; i < 10; i++) { await H('lifeAdvance', [30]); await p.evaluate(() => __pump(3)); const m = await H('mem'); calls += m.calls; tris += m.triangles; n++; }
      out[name] = Math.round(calls / n) + ' calls, ' + Math.round(tris / n / 1000) + 'k tris';
    }
    console.log(dev.padEnd(10), v, JSON.stringify(out));
    await ctx.close();
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
