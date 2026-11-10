'use strict';
// LD NESv17: draw calls and triangles for v16 vs v17 under the same conditions: same seed, 20 moments spread over a
// 10-minute day (people move, so one snapshot is not a fair comparison), the same three views, desktop and an emulated
// iPhone 13. Headless Chromium + SwiftShader. Frame rate is not measured: software rendering says nothing about a phone GPU.
//   node qa/cartoon-v17/perf-v16-v17.js <v16.html> <v17.html>
const { chromium, devices } = require('playwright');
const path = require('path');
const files = { v16: path.resolve(process.argv[2]), v17: path.resolve(process.argv[3]) };
const VIEWS = [['lobby high', 0, 5.2, Math.PI, 'high'], ['lobby close', 0, 5.2, Math.PI, 'close'], ['cardiology', -4.5, -3, 0, 'high']];
const V17 = [['floor 2 hall', 40, 5.2, Math.PI, 'high'], ['floor 3 hall', 80, 5.2, Math.PI, 'high'], ['ENT room (F2)', 35.5, -3, 0, 'high']];   // v17 only
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [label, ctxOpts] of [['desktop 1280x720', { viewport: { width: 1280, height: 720 } }], ['iPhone 13 portrait (emulated)', devices['iPhone 13']]]) {
    for (const ver of ['v16', 'v17']) {
      const ctx = await b.newContext(ctxOpts), p = await ctx.newPage();
      await p.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
        window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
      await p.goto('file://' + files[ver] + '?seed=3&fixedres'); await p.waitForFunction(() => window.__NES_DEMO__);
      await p.evaluate(() => __pump(2)); await p.uncheck('#sndOn'); await p.click('#bStart'); await p.evaluate(() => __pump(20));
      const H = (n, a = []) => p.evaluate(([n, a]) => __NES_DEMO__[n](...a), [n, a]);
      const acc = {}; let ppl = 0;
      for (let i = 0; i < 20; i++) {
        const s = await H('lifeAdvance', [30]); ppl += s.people.length;
        for (const [name, x, z, yaw, mode] of (ver === 'v17' ? VIEWS.concat(V17) : VIEWS)) { await H('teleport', [x, z]); await H('setCam', [mode, yaw, 1]); await p.evaluate(() => __pump(3)); const m = await H('mem');
          const a = acc[name] || (acc[name] = { calls: [], tris: [] }); a.calls.push(m.calls); a.tris.push(m.triangles); }
      }
      const row = { device: label, version: ver, avgPeopleWalking: +(ppl / 20).toFixed(1) };
      for (const k in acc) { const avg = (v) => Math.round(v.reduce((x, y) => x + y, 0) / v.length); row[k] = { calls_avg: avg(acc[k].calls), calls_max: Math.max(...acc[k].calls), tris_avg: avg(acc[k].tris) }; }
      console.log(JSON.stringify(row));
      await ctx.close();
    }
  }
  await b.close();
})();
