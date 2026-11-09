// Geometric camera sweep (LD NESv14). For each build: 6 places x 2 cameras x 2 zooms x 12 angles, desktop 640x400 and
// phone portrait 390x844 / landscape 844x390. Fixed 60 fps clock; each view is given 45 frames (0.75 s) to settle, then:
//   hidden    = no line of sight from the camera to the player's head NOR to the middle of the body
//   offscreen = the head is outside the picture
//   small     = the player (feet to top of head) is less than 9% of the picture height
//   offcentre = the head is more than 60% of the way from the centre to an edge
// Test copies get a read-only hook (_frame/_setPos) injected; the builds themselves are not changed.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const HOOK = 'window.__NES_DEMO__ = {\n  _setPos:function(x,z){ playerPos.x=x; playerPos.z=z; },\n' +
  '  _frame:function(){ camera.updateMatrixWorld(); var P=function(y){ return new T.Vector3(playerPos.x,y,playerPos.z).project(camera); };' +
  ' var hd=P(1.45), ft=P(0.02), tp=P(1.78), c={x:camera.position.x,y:camera.position.y,z:camera.position.z};' +
  ' return {hx:hd.x, hy:hd.y, h:Math.abs(tp.y-ft.y)/2, losHead:segBlock(c,{x:playerPos.x,y:1.45,z:playerPos.z},0)===Infinity,' +
  ' losBody:segBlock(c,{x:playerPos.x,y:0.9,z:playerPos.z},0)===Infinity, behind: hd.z>1}; },';
const PLACES = { 'L1-lobby-backwall': [0, 0.45], 'L2-cardio-doorway': [-4.5, 0.0], 'L3-cardio-corner': [-7.45, -7.45],
  'L4-cardio-inner-wall': [-1.35, -4], 'L5-lobby-front-corner': [-7.45, 8.4], 'L6-ortho-corner': [7.45, -7.45] };
(async () => {
  const builds = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const summary = {};
  for (const f of builds) {
    const src = fs.readFileSync(f, 'utf8'); if (src.split('window.__NES_DEMO__ = {').length !== 2) throw new Error('hook anchor ' + f);
    const tmp = f.replace(/\.html$/, '') + '.sweep.html'; fs.writeFileSync(tmp, src.replace('window.__NES_DEMO__ = {', HOOK));
    const rows = [];
    for (const [vname, vp] of [['desktop', { width: 320, height: 200 }], ['portrait', { width: 195, height: 422 }], ['landscape', { width: 422, height: 195 }]]) {
      const p = await browser.newPage({ viewport: vp });
      const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
      await p.addInitScript(() => { let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
        window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } }; });
      await p.goto('file://' + path.resolve(tmp)); await p.waitForFunction(() => window.__NES_DEMO__);
      await p.evaluate(() => __pump(2)); await p.click('#bStart'); await p.evaluate(() => __pump(20));
      const places = vname === 'desktop' ? Object.keys(PLACES) : ['L2-cardio-doorway', 'L3-cardio-corner', 'L4-cardio-inner-wall'];
      for (const place of places) for (const mode of ['high', 'close']) for (const zoom of (vname === 'desktop' ? [1, 1.6] : [1])) for (let a = 0; a < 8; a++) {
        const yaw = a * Math.PI / 4;
        const r = await p.evaluate(([x, z, mode, yaw, zoom]) => { __NES_DEMO__._setPos(x, z); __NES_DEMO__.setCam(mode, yaw, zoom); __pump(45); return __NES_DEMO__._frame(); }, [...PLACES[place], mode, yaw, zoom]);
        const v = [];
        if (!r.losHead && !r.losBody) v.push('hidden');
        if (r.behind || Math.abs(r.hx) > 1 || Math.abs(r.hy) > 1) v.push('offscreen');
        if (r.h < 0.09) v.push('small');
        if (Math.abs(r.hx) > 0.6 || Math.abs(r.hy) > 0.6) v.push('offcentre');
        rows.push({ view: vname, place, mode, zoom, a, verdict: v.join('+') || 'OK', hx: +r.hx.toFixed(2), hy: +r.hy.toFixed(2), h: +r.h.toFixed(3), losHead: r.losHead, losBody: r.losBody });
      }
      if (errs.length) rows.push({ view: vname, errors: errs });
      await p.close();
    }
    const n = rows.filter((r) => r.verdict).length, cnt = (k) => rows.filter((r) => r.verdict && r.verdict.includes(k)).length;
    summary[path.basename(f)] = { frames: n, ok: rows.filter((r) => r.verdict === 'OK').length, hidden: cnt('hidden'), offscreen: cnt('offscreen'), small: cnt('small'), offcentre: cnt('offcentre'),
      byView: ['desktop', 'portrait', 'landscape'].map((v) => v + ' ' + rows.filter((r) => r.view === v && r.verdict === 'OK').length + '/' + rows.filter((r) => r.view === v && r.verdict).length).join(', '),
      errors: rows.filter((r) => r.errors).map((r) => r.errors).flat() };
    fs.writeFileSync(f.replace(/\.html$/, '') + '.sweep.json', JSON.stringify(rows, null, 1));
  }
  console.log(JSON.stringify(summary, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
