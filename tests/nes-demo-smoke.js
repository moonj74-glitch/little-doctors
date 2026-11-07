'use strict';
// Smoke checks for nes-demo.html (LD NESv1). No browser here: these verify structure,
// CSP hashes and script compilability only — NOT gameplay. Browser/visual checks are
// for Claude's Playwright setup (window.__NES_DEMO__ hooks are exposed for that).
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'nes-demo.html'), 'utf8');
let checks = 0;
const ok = (f) => { f(); checks++; };

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(() => assert.equal(scripts.length, 2, 'three.js block + demo script block'));
ok(() => assert.ok(scripts[0].includes('"158"'), 'three.js r158 inlined verbatim'));

// CSP: every inline script hash must be present in _headers
const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');
const csp = (headers.match(/script-src [^;]+;/) || [''])[0];
scripts.forEach((s, i) => ok(() => {
  const h = "'sha256-" + crypto.createHash('sha256').update(s, 'utf8').digest('base64') + "'";
  assert.ok(csp.includes(h), 'CSP contains hash of script block ' + i);
}));
// main game untouched on this branch: its script hash from main must also be present
ok(() => {
  assert.equal(fs.statSync(path.join(root, 'index.html')).size, 1199185, 'index.html unchanged (v1.6 byte size)');
  const h = crypto.createHash('md5').update(fs.readFileSync(path.join(root, 'index.html'))).digest('hex');
  assert.equal(h, '34077cf60a8c1626d8a2fc87e0fc8444', 'index.html MD5 matches approved v1.6');
});

// demo script compiles and exposes the required features
ok(() => new vm.Script(scripts[1]));
const src = scripts[1];
['camMode', 'toggleCam', '__NES_DEMO__', 'joy', 'drawMap', 'openEcg', 'openXray', 'fitBuffer', 'REDUCED', 'littleDoctors.nesDemo.v1', 'LOW_W'].forEach(tok =>
  ok(() => assert.ok(src.includes(tok), 'demo script contains ' + tok)));
// NESv7 regression tokens
ok(() => assert.ok(src.includes('pointFree'), 'camera occlusion uses free-point search (H2)'));
ok(() => assert.ok(src.includes('100, 960'), 'portrait buffer min width 100 keeps square pixels (H1, NESv10)'));
ok(() => assert.ok(src.includes('cx="72"'), 'left-leg electrode on patient\'s left leg (NEW-2)'));
ok(() => assert.ok(src.includes('addEventListener("click"'), 'keyboard/mouse activation via click (NEW-1)'));
ok(() => assert.ok(src.includes('parents/xrays.html'), 'X-ray card cites the main game\'s X-ray source (LOW)'));
ok(() => assert.ok(!html.includes('user-scalable=no'), 'page zoom allowed (L4)'));
ok(() => assert.ok(html.includes('image-rendering:pixelated'), 'canvas CSS upscales with nearest-neighbour (8-bit look)'));

console.log(checks + ' nes-demo smoke checks passed (structure + CSP + compile; no browser gameplay run).');
