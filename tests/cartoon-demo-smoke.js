'use strict';
// Smoke checks for cartoon-demo.html (LD NESv12 cartoon lobby preview). Structure, CSP hashes, compile, and the
// presence of the systems it shares with the tested NES demo. NOT gameplay: browser checks are separate.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'), 'utf8');
let checks = 0; const ok = (f) => { f(); checks++; };
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
ok(() => assert.equal(scripts.length, 2, 'three.js block + demo block'));
ok(() => assert.ok(scripts[0].includes('"158"'), 'three.js r158 inlined verbatim (same CSP hash as the main game)'));
const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8'), csp = (headers.match(/script-src [^;]+;/) || [''])[0];
scripts.forEach((s, i) => ok(() => assert.ok(csp.includes("'sha256-" + crypto.createHash('sha256').update(s, 'utf8').digest('base64') + "'"), 'CSP has hash of block ' + i)));
ok(() => new vm.Script(scripts[1]));
const src = scripts[1];
['placeCamera', 'segBlock', 'bindBtn', 'openEcg', 'openXray', '__NES_DEMO__', 'MeshToonMaterial', 'CapsuleGeometry', 'outlineOf', 'littleDoctors.cartoonDemo.v1', 'outerX = R===ROOM_L ? R.x1 : R.x2'].forEach((t) =>
  ok(() => assert.ok(src.includes(t), 'demo script contains ' + t)));
ok(() => assert.ok(!html.includes('image-rendering:pixelated'), 'no pixelated rendering'));
ok(() => assert.ok(!html.includes('user-scalable=no'), 'page zoom allowed'));
ok(() => { const h = crypto.createHash('md5').update(fs.readFileSync(path.join(root, 'index.html'))).digest('hex'); assert.equal(h, '34077cf60a8c1626d8a2fc87e0fc8444', 'index.html is the approved v1.6'); });
console.log(checks + ' cartoon-demo smoke checks passed (structure + CSP + compile; no browser gameplay run).');
