'use strict';
// LD NESv15: a long day in the living hospital (30 simulated minutes, fixed seed, fixed 60 fps clock).
// Checks that the hospital keeps flowing and that people, speech bubbles and their meshes are cleaned up as they leave
// (no growing number of objects, geometries or textures). Served with the branch's _headers CSP.
//   node tests/cartoon-v15-soak.js
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), FILE = 'cartoon-demo.html';
const html = fs.readFileSync(path.join(ROOT, FILE));
const headers = {};
fs.readFileSync(path.join(ROOT, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) pass++; else fail++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (info !== undefined ? '  :: ' + info : '')); }
(async () => {
  const srv = http.createServer((q, r) => { if (q.url === '/' || q.url.startsWith('/' + FILE)) { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); } else { r.writeHead(404); r.end(); } });
  await new Promise((res) => srv.listen(0, '127.0.0.1', res));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', (e) => errors.push(String(e)));
    p.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) errors.push(m.text()); });
    await p.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/' + FILE + '?seed=' + (process.env.SEED || 9));
    await p.waitForFunction(() => window.__NES_DEMO__); await p.evaluate(() => __pump(2));
    await p.click('#bStart'); await p.evaluate(() => __pump(30));
    const H = (n, a = []) => p.evaluate(([n, a]) => __NES_DEMO__[n](...a), [n, a]);
    const rows = [];
    for (let m = 1; m <= 30; m++) {
      const s = await H('lifeAdvance', [60]); await p.evaluate(() => __pump(3));
      const mem = await H('mem');
      rows.push({ min: m, inside: s.inside, people: s.people.filter((x) => x.kind !== 'staff').length, arrivals: s.arrivals, departures: s.departures, queue: s.queue, ...mem });
    }
    rows.forEach((r) => console.log('  min ' + String(r.min).padStart(2) + '  inside ' + r.inside + '  people ' + String(r.people).padStart(2) + '  arrived ' + String(r.arrivals).padStart(3) + '  left ' + String(r.departures).padStart(3) + '  objects ' + r.objects + '  geometries ' + r.geometries + '  textures ' + r.textures + '  draw calls ' + r.calls));
    const peakPeople = Math.max(...rows.map((r) => r.people)), peakInside = Math.max(...rows.map((r) => r.inside));
    check('Never more than 6 patients inside, all day', peakInside <= 6, 'peak ' + peakInside);
    check('Never more than 12 patients and family members about (v17: staff counted separately; 14 staff on three floors)', peakPeople <= 12, 'peak ' + peakPeople);
    const stalls = []; for (let i = 5; i < rows.length; i += 5) if (rows[i].departures <= rows[i - 5].departures) stalls.push(rows[i].min);
    check('Patients keep going home every five minutes, all day (no backlog)', stalls.length === 0, stalls.length ? 'no departures in the 5 min before minute ' + stalls.join(', ') : rows[rows.length - 1].departures + ' went home in 30 min');
    const last = rows[rows.length - 1];
    check('Everyone who arrived is either still inside or has gone home', last.arrivals - last.departures === last.inside, last.arrivals + ' arrived, ' + last.departures + ' left, ' + last.inside + ' inside');
    const steady = rows.slice(4), maxG = Math.max(...steady.map((r) => r.geometries)), minG = Math.min(...steady.map((r) => r.geometries));
    const maxT = Math.max(...steady.map((r) => r.textures)), maxO = Math.max(...steady.map((r) => r.objects));
    const growth = (k) => rows[rows.length - 1][k] - rows[4][k];
    check('No geometry leak: GPU geometries stay level after the first minutes', maxG - minG <= 120 && growth('geometries') <= 60, 'minute 5: ' + rows[4].geometries + ', end: ' + last.geometries + ', range ' + minG + '-' + maxG);
    check('No texture leak (speech bubbles are freed)', maxT - rows[4].textures <= 40, 'minute 5: ' + rows[4].textures + ', max: ' + maxT + ', end: ' + last.textures);
    check('No scene object leak', maxO - rows[4].objects <= 400, 'minute 5: ' + rows[4].objects + ', max: ' + maxO + ', end: ' + last.objects);
    check('No page errors or CSP violations', errors.length === 0, errors.slice(0, 3).join(' | '));
  } catch (e) { console.log(e); fail++; }
  await b.close(); srv.close();
  console.log(pass + '/' + (pass + fail) + ' long-day checks passed (Chromium, fixed seed and 60 fps clock, 30 simulated minutes). Real phones and Safari are separate.');
  process.exit(fail ? 1 : 0);
})();
