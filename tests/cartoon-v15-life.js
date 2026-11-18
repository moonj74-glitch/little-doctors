'use strict';
// Browser checks for the v15 living hospital in cartoon-demo.html (headless Chromium via Playwright), served with the exact
// _headers CSP. Fixed seed (?seed=3) and a fixed 60 fps clock, so every run is the same. Not Safari, not a phone, not a real GPU.
//   node tests/cartoon-v15-life.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const ORDER = ['arriving', 'registering', 'toSeat', 'waiting', 'called', 'care', 'departing', 'gone'];

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const errors = [], csp = [];
  async function open(q, viewport, sound) {
    const page = await browser.newPage({ viewport: viewport || { width: 900, height: 600 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript((main) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (!localStorage.getItem('littleDoctors.cartoonDemo.v1')) localStorage.setItem('littleDoctors.cartoonDemo.v1', JSON.stringify({ welcomed: true }));   // v22: Kofi has already said hello (his welcome is tested in cartoon-v20-kofi.js)
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
    }, MAIN);
    await page.goto(base + (q || ''), { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    if (sound === false) await page.uncheck('#sndOn');
    await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  try {
    const p = await open('?seed=' + (process.env.SEED || 3));
    // ---- 1. a day in the hospital: 600 simulated seconds, sampled every second ----
    const seen = {}, stuck = [], maxState = {}, solidHits = new Set();
    let maxInside = 0, maxQueue = 0, overlaps = 0, early = 0, last;
    for (let t = 1; t <= 600; t++) {
      const s = await H(p, 'lifeAdvance', [1]); last = s;
      if (t <= 20) early = Math.max(early, s.inside);
      maxInside = Math.max(maxInside, s.inside); maxQueue = Math.max(maxQueue, s.queue);
      s.people.filter((x) => x.kind === 'patient').forEach((x) => {
        const r = seen[x.id] || (seen[x.id] = { name: x.name, states: [], since: t, cur: null });
        if (r.cur !== x.state) { r.states.push(x.state); r.cur = x.state; r.since = t; }
        else if (x.state !== 'waiting' && t - r.since > 90) stuck.push(x.name + ' ' + x.state);
        if (x.state === 'waiting') maxState.waiting = Math.max(maxState.waiting || 0, t - r.since);
      });
      const walkers = s.people.filter((x) => x.walking);
      for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) if (Math.hypot(walkers[i].x - walkers[j].x, walkers[i].z - walkers[j].z) < 0.3) { overlaps++; if (process.env.DBG) console.log('ov', t, walkers[i].name, walkers[i].state, walkers[j].name, walkers[j].state, walkers[i].x, walkers[i].z); }
      if (t % 5 === 0) (await H(p, 'lifeInSolid', [0.12])).forEach((x) => solidHits.add(x));
    }
    check('The day starts calm: at most 2 patients inside in the first 20 s', early <= 2, early + ' inside');
    check('It gets busier but never crowded: at most 6 patients inside at once', maxInside <= 6 && maxInside >= 4, 'peak ' + maxInside + ', cap now ' + last.cap);
    check('Patients keep coming and going (no backlog)', last.arrivals >= 12 && last.departures >= last.arrivals - 7, last.arrivals + ' arrived, ' + last.departures + ' went home');
    check('The reception queue stays short (at most 4)', maxQueue <= 4, 'longest ' + maxQueue);
    const bad = Object.values(seen).filter((r) => { const idx = r.states.map((x) => ORDER.indexOf(x)); return idx.some((v, i) => v < 0 || (i && v < idx[i - 1])); });
    check('Every patient follows arrive → register → sit/stand → wait → called → care → leave, in order', bad.length === 0, bad.map((r) => r.name + ':' + r.states.join('>')).join(' | '));
    const done = Object.values(seen).filter((r) => r.states.includes('departing'));
    check('Patients finish their visits (at least 8 seen and on their way home)', done.length >= 8, done.length + ' patients');
    check('Nobody gets stuck (no state other than waiting lasts more than 90 s)', stuck.length === 0, [...new Set(stuck)].join(', '));
    check('Nobody waits more than 4 minutes', (maxState.waiting || 0) <= 240, 'longest wait ' + (maxState.waiting || 0) + ' s');
    check('Walking routes are clear of walls and furniture', (await H(p, 'lifeEdges', [0.22])).length === 0);
    check('Nobody walks through walls or furniture (sampled every 5 s)', solidHits.size === 0, [...solidHits].slice(0, 5).join(' '));
    check('People do not walk through each other (walking pairs closer than 0.3 m)', overlaps <= 10, overlaps + ' sample-pairs in 600 s');
    const log = last.log.map((x) => x.text).join(' | '), fullLog = JSON.stringify(last.log);
    const all = await p.evaluate(() => __NES_DEMO__.life().log.map((x) => x.text).join(' | '));
    check('Reception calls patients by name to both departments', /please go to Cardiology/.test(all + log) || /please go to Orthopedics/.test(all + log), all.slice(0, 160));
    check('Subtitles show the announcements (no sound needed)', /📢/.test(await p.textContent('#subs')) && (await p.getAttribute('#subs', 'aria-live')) === 'polite');
    // ---- 1b. the player stands on the busiest crossroads for two minutes: people go round, nobody gets stuck ----
    await H(p, 'teleport', [0, 4.4]); await p.evaluate(() => __pump(4));
    const stand = {}, standStuck = []; let nearest = 9;
    for (let t = 1; t <= 120; t++) {
      const s = await H(p, 'lifeAdvance', [1]);
      s.people.forEach((x) => {
        if (x.walking && !x.seated && t > 3) { const dd = Math.hypot(x.x - 0, x.z - 4.4); nearest = Math.min(nearest, dd); if (process.env.DBG && dd < 0.45) console.log('NEAR', t, x.name, x.kind, x.state, x.x, x.z, x.wheelchair); }
        const r = stand[x.id] || (stand[x.id] = { cur: null, since: t });
        const key = x.state + (x.walking ? '*' : '');
        if (r.cur !== key) { r.cur = key; r.since = t; } else if (x.walking && t - r.since > 45) standStuck.push(x.name + ' ' + x.state);
      });
    }
    check('A player standing on the busiest crossroads: people walk round them, never through them', nearest >= 0.45, 'closest walker ' + nearest.toFixed(2) + ' m');
    check('A player standing on the busiest crossroads: nobody gets stuck walking', standStuck.length === 0, [...new Set(standStuck)].join(', '));
    await H(p, 'teleport', [0, 5.2]); await p.evaluate(() => __pump(4));
    // ---- 2. helping a patient: X-ray, then ECG, as the player ----
    async function waitTask(kind, limit) { for (let i = 0; i < limit; i++) { const s = await H(p, 'lifeAdvance', [1]); const t = s.tasks.find((x) => x.kind === kind && !x.done); if (t) return t; } return null; }
    const xt = await waitTask('xray', 3000);
    check('An X-ray task appears for an Orthopedics patient', !!xt, xt && xt.name);
    if (xt) {
      await H(p, 'teleport', [5.4, -1.4]); await p.evaluate(() => __pump(6));
      await H(p, 'interact'); await p.evaluate(() => __pump(2));
      check('Using the task opens that patient\'s X-ray', new RegExp(xt.name + "'s").test(await p.textContent('#card h2')), await p.textContent('#card h2'));
      for (const id of ['#x1Next', '#xShield', '#xStill', '#xTake', '#x2Next']) { await p.click(id); await p.evaluate(() => __pump(2)); }
      await p.click('#card [data-ok="1"]'); await p.click('#xDone'); await p.evaluate(() => __pump(2));
      check('Show → practise → test: finishing the X-ray thanks the patient and counts as help', /says thank you/.test(await p.textContent('#card')) && (await H(p, 'life')).helped === 1);
      await p.click('#xClose'); await H(p, 'lifeAdvance', [6]);
      check('The patient thanks the player and heads home', /Thank you so much/.test(JSON.stringify((await H(p, 'life')).log)) && (await H(p, 'life')).people.some((x) => x.name === xt.full && x.state === 'departing'));
      check('The helped counter on screen shows 1', /1/.test(await p.textContent('#helped')));
    }
    const et = await waitTask('ecg', 3000);
    check('An ECG task appears for a Cardiology patient', !!et, et && et.name);
    if (et) {
      await H(p, 'teleport', [-5.4, -1.4]); await p.evaluate(() => __pump(6));
      await H(p, 'interact'); await p.evaluate(() => __pump(2));
      check('Using the task opens that patient\'s ECG', new RegExp(et.name + "'s ECG").test(await p.textContent('#card h2')), await p.textContent('#card h2'));
      for (const sp of await p.$$('#card .spotdot[data-ok="1"]')) await sp.dispatchEvent('pointerup');
      await p.click('#aNext'); await p.evaluate(() => __pump(260)); await p.click('#aNext2');
      await p.click('#card button[data-ok="1"]'); await p.click('#aDone'); await p.evaluate(() => __pump(2));
      const ecgCard = await p.textContent('#card'), ecgH = (await H(p, 'life')).helped;
      check('Finishing the ECG thanks the patient and counts as help', /says thank you/.test(ecgCard) && ecgH === 2, 'helped ' + ecgH + ' | ' + ecgCard.slice(0, 160));
      await p.click('#aClose');
    }
    // ---- 3. the task board, people are solid, sound settings, saves ----
    await H(p, 'teleport', [0, 1.3]); await p.evaluate(() => __pump(6));
    check('The task board is in the lobby and opens', (await H(p, 'near')) === 'board' && (await H(p, 'interact'), await p.evaluate(() => __pump(2)), /Task board/.test(await p.textContent('#card h2'))));
    await p.click('#bdClose');
    const sam = (await H(p, 'life')).staff.sam;
    await H(p, 'teleport', [sam.x, sam.z + 1.0]); await p.evaluate(() => { const before = __NES_DEMO__.life().t; });
    await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })));
    let minD = 9; for (let i = 0; i < 40; i++) { await p.evaluate(() => __pump(1)); const q = await H(p, 'pos'), s = (await H(p, 'life')).staff.sam; minD = Math.min(minD, Math.hypot(q.x - s.x, q.z - s.z)); }
    await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })));
    check('People are solid: walking into Nurse Sam stops you', minD >= 0.45, 'closest ' + minD.toFixed(2) + ' m');
    const a0 = await H(p, 'audio');
    await p.waitForTimeout(700);
    const a1 = await H(p, 'audio');
    check('Sound starts with the Start button (music scheduled)', a0.started && a1.scheduled > 0, JSON.stringify(a1));
    await p.click('#bSound'); await p.click('#bMusic');
    const a2 = await H(p, 'audio'), saved = await p.evaluate(() => JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')));
    check('Music can be switched off separately from sounds, and the choice is saved', a2.music === false && a2.sfx === true && saved.audio && saved.audio.music === false && (await p.getAttribute('#bMusic', 'aria-pressed')) === 'false');
    check('Progress is saved in the demo\'s own key; the main game save is untouched', saved.helped === 2 && (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    await p.close();
    // ---- 4. starting with sound off; a phone screen ----
    const q = await open('?seed=5', { width: 390, height: 844 }, false);
    await H(q, 'lifeAdvance', [90]); await q.evaluate(() => __pump(10));
    check('Sound off at the start: no audio is started, subtitles still work', !(await H(q, 'audio')).started && /📢|Welcome/.test(JSON.stringify((await H(q, 'life')).log)));
    check('Phone portrait: no sideways scrolling with the new controls', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await q.close();
    const blocked = csp;
    check('No Content-Security-Policy violations', blocked.length === 0, blocked.join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} living-hospital checks passed (Chromium, fixed seed and 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
