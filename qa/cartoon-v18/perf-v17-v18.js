// Draw calls and triangles at the same spots in two builds (fixed 60 fps clock, same seed). node perf.js <a.html> <b.html>
const fs = require('fs'), http = require('http');
const { chromium, devices } = require('playwright');
const SPOTS = [['lobby start', 0, 5.2], ['lobby after 5 min', 0, 5.2, 300], ['Cardiology', -4.5, -4], ['Dentistry', 11, 3], ['Floor 2 hall', 40, 5], ['Neurology (F2)', 51, 3], ['Floor 3 hall', 80, 5]];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [label, opts] of [['desktop 1280x800', { viewport: { width: 1280, height: 800 } }], ['iPhone 13 portrait (emulated)', devices['iPhone 13']]]) {
    for (const file of process.argv.slice(2)) {
      const html = fs.readFileSync(file);
      const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); });
      await new Promise((o) => srv.listen(0, '127.0.0.1', o));
      const ctx = await b.newContext(opts); const p = await ctx.newPage();
      await p.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
      await p.goto('http://127.0.0.1:' + srv.address().port + '/?seed=3&fixedres'); await p.waitForFunction(() => window.__NES_DEMO__);
      await p.evaluate(() => { __pump(2); document.getElementById('sndOn').checked = false; document.getElementById('bStart').click(); __pump(20); });
      const out = [];
      for (const [name, x, z, adv] of SPOTS) {
        const m = await p.evaluate(([x, z, adv]) => { if (adv) __NES_DEMO__.lifeAdvance(adv); __NES_DEMO__.teleport(x, z); __NES_DEMO__.setCam('high', 0, 1); __pump(40); const m = __NES_DEMO__.mem(); return { calls: m.calls, tris: m.triangles }; }, [x, z, adv || 0]);
        out.push(name + ': ' + m.calls + ' calls, ' + Math.round(m.tris / 1000) + 'k tris');
      }
      console.log(label + ' | ' + file.split('/').slice(-2).join('/') + ' | ' + out.join(' · '));
      await ctx.close(); srv.close();
    }
  }
  await b.close();
})();
