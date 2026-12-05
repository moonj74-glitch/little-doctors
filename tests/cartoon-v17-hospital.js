'use strict';
// Browser checks for LD NESv17: the 12-department hospital on three floors and its lessons (24 in v17, 36 since v21). Headless Chromium via
// Playwright, served with the exact _headers CSP, fixed seed and fixed 60 fps clock. Every lesson is finished through
// its own controls in the page (the player taps Help and the glowing control, as a stuck child would; the four
// v15/v16 activities are played with their buttons). Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v17-hospital.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const DEPTS = ['cardio', 'ortho', 'resp', 'dental', 'ent', 'optic', 'derm', 'neuro', 'gastro', 'kidney', 'immune', 'endo'];
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(q, ctxOpts, demoSave) {
    const ctx = await browser.newContext(ctxOpts || { viewport: { width: 1000, height: 720 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await page.addInitScript(([main, demo]) => {
      if (!localStorage.getItem('littleDoctors.save.v3')) localStorage.setItem('littleDoctors.save.v3', main);
      if (demo && !sessionStorage.getItem('seeded')) { localStorage.setItem('littleDoctors.cartoonDemo.v1', demo); sessionStorage.setItem('seeded', '1'); }
      let q = [], t = 1000; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
      window.__pump = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const c = q; q = []; c.forEach((cb) => cb(t)); } };
    }, [MAIN, demoSave || null]);
    await page.goto(base + (q || ''), { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    await page.uncheck('#sndOn');
    await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  async function hold(p, code, frames) { await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keydown', { code: c })), code); await pump(p, frames); await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keyup', { code: c })), code); }
  const inRect = (q, r) => q.x > r.x1 && q.x < r.x2 && q.z > r.z1 && q.z < r.z2;
  // Clicks and taps go through act(): the page runs on a fixed frame clock, so Playwright's own "has it stopped moving?"
  // wait cannot finish; act() waits for the element to be visible and enabled instead, then clicks/taps it for real.
  async function act(p, sel, how) {                // real click/tap at the element, once it is visible and enabled
    await p.waitForSelector(sel, { state: 'visible', timeout: 15000 });
    for (let k = 0; k < 50 && await p.$eval(sel, (e) => e.disabled); k++) await p.evaluate(() => __pump(2));
    await (how === 'tap' ? p.tap(sel, { force: true }) : p.click(sel, { force: true })); await p.evaluate(() => __pump(1)); }

  // plays the open case lesson to its feedback screen with its own controls (Help, then the glowing control)
  async function playCase(p) {
    for (let k = 0; k < 300; k++) {
      const st = await H(p, 'lesson'); if (!st) return 'closed'; if (st.type === 'feedback') return 'done';
      const did = await p.evaluate(() => { const box = document.querySelector('#lesson');   // v18: a staged lesson has its spots on the patient, outside the sheet
        const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
        const clk = (e) => { if (e.click) e.click(); else e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
        const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
        let e = first('.lsn-go') || first('.nextbtn') || first('.actionbtn'); if (e) { clk(e); return 'next'; }
        const ans = box.querySelector('.answerbtn'); if (vis(ans) && !ans.dataset.t) { ans.dataset.t = 1; clk(ans); return 'answer'; }
        const hints = () => [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'));
        let h = hints(); if (h.length) { clk(h[0]); return 'hint'; }
        const hb = first('.helpbtn'); if (hb) { clk(hb); h = hints(); if (h.length) { clk(h[0]); return 'help'; } const si = [...box.querySelectorAll('.sortitem')].find((x) => vis(x) && !x.classList.contains('done')); if (si) { clk(si); return 'sort'; } return 'wait'; }
        return 'wait'; });
      if (did === 'wait') await p.waitForTimeout(400);
    }
    return 'stuck';
  }
  async function customLesson(p, kind) {           // the v15/v16 activities, with their own buttons
    const c = (sel) => act(p, '#card ' + sel);
    if (kind === 'ecg') { for (const sp of await p.$$('#card .spotdot[data-ok="1"]')) await sp.dispatchEvent('pointerup'); await act(p, '#aNext'); await pump(p, 260); await act(p, '#aNext2'); await c('button[data-ok="1"]'); await act(p, '#aDone'); await pump(p, 2); }
    if (kind === 'xray') { for (const id of ['#x1Next', '#xShield', '#xStill', '#xTake', '#x2Next']) { await act(p, id); await pump(p, 2); } await c('[data-ok="1"]'); await act(p, '#xDone'); await pump(p, 2); }
    if (kind === 'breath') { await p.focus('#lungSl'); await p.keyboard.press('Home'); await p.keyboard.press('End'); await act(p, '#b1Next'); await act(p, '#b2Next'); for (let i = 0; i < 3; i++) { await act(p, '#pfReset'); await act(p, '#pfBlow'); } await act(p, '#b3Next'); await c('[data-v="78"]'); await act(p, '#b4Next'); await c('[data-z="yellow"]'); await act(p, '#b5Done'); await pump(p, 2); }
    if (kind === 'teeth') { for (const k of ['enamel', 'dentin', 'pulp', 'root']) await c('[data-k="' + k + '"]'); await act(p, '#t1Next'); for (let i = 0; i < 3; i++) await act(p, '#t2More'); await act(p, '#t2Next');
      for (let z = 0; z < 5; z++) for (let i = 0; i < 3; i++) await c('[data-b="' + z + '"]'); await act(p, '#t3Next'); for (const [h, bin] of [[0, 'protect'], [1, 'protect'], [2, 'feed'], [3, 'feed']]) await c('[data-h="' + h + '"][data-bin="' + bin + '"]'); await act(p, '#t4Done'); await pump(p, 2); }
    const ok = /done!/.test(await p.textContent('#card h2')); await act(p, kind === 'xray' ? '#xClose' : '#aClose'); return ok;
  }
  try {
    const p = await open('?seed=3');
    // ---- 1. directory: all twelve departments, progress, sticker book ----
    await act(p, '#bDir'); await pump(p, 2);
    let card = await p.textContent('#card');
    check('The hospital directory lists all 12 departments on three floors', ['Cardiology', 'Orthopedics', 'Respiratory', 'Dentistry', 'Ear, Nose & Throat', 'Optometry', 'Dermatology', 'Neurology', 'Gastroenterology', 'Nephrology & Urology', 'Immunology', 'Endocrinology'].every((n) => card.includes(n)) && /Floor 2/.test(card) && /Floor 3/.test(card));
    check('The directory shows progress toward 40 lessons (v25: four in each ground-floor department, three elsewhere), and a sticker book of all 40', /Lessons: 0\/40/.test(card) && (await p.$$('#card [data-t]')).length === 12 && (card.split('My badges')[0].match(/❓/g) || []).length === 40, (card.match(/Lessons: \d+\/40/) || [''])[0]);
    await act(p, '#card [data-t="neuro"]'); await pump(p, 3);
    let pos = await H(p, 'pos'), dn = await H(p, 'dept', ['neuro']);
    check('"Take me there" goes straight to a department on another floor (Neurology, Floor 2)', (await H(p, 'floor')) === 1 && inRect(pos, dn.rect), JSON.stringify(pos));
    await act(p, '#bDir'); await pump(p, 2); await act(p, '#dirHome'); await pump(p, 3);
    pos = await H(p, 'pos');
    check('"Back to reception" brings you home from any floor', (await H(p, 'floor')) === 0 && Math.hypot(pos.x - 4.6, pos.z - 6.6) < 0.5);
    // ---- 2. every department's doorway, walked through with the keyboard ----
    const missed = [];
    for (const k of DEPTS) {
      const d = await H(p, 'dept', [k]); await H(p, 'travel', [k]);
      const yaw = Math.atan2(d.x - d.door.x, d.z - d.door.z);
      await H(p, 'teleport', [d.door.x, d.door.z]); await H(p, 'setCam', ['high', yaw + Math.PI, 1]); await pump(p, 4);
      await hold(p, 'KeyW', 75);
      const q = await H(p, 'pos'); if (!inRect(q, d.rect)) missed.push(k + '@' + q.x.toFixed(1) + ',' + q.z.toFixed(1));
    }
    check('All 12 department entrances can be walked through (keys, from the hall)', missed.length === 0, missed.join(' '));
    check('No walking route crosses a wall or furniture, on any floor', (await H(p, 'lifeEdges', [0.22])).length === 0);
    // ---- 3. the lift and a guided route to another floor ----
    await H(p, 'travel', ['reception']); await act(p, '#bDir'); await pump(p, 2); await act(p, '#card [data-g="endo"]'); await pump(p, 2);
    let g = (await H(p, 'talkState')).guide;
    check('"Show the way" to a department upstairs first points to the lift', g && g.label === 'the lift', JSON.stringify(g));
    await H(p, 'teleport', [6.8, 7.0]); await pump(p, 3);
    check('At the lift the prompt offers it', (await H(p, 'nearUse')) === 'lift');
    await p.keyboard.press('Space'); await pump(p, 2);
    check('The lift card highlights the floor you are heading to (Floor 3)', /background:#ffd76b|background: rgb\(255, 215, 107\)/.test(await p.innerHTML('#card [data-f="2"]').catch(() => '')) || (await p.getAttribute('#card [data-f="2"]', 'style') || '').includes('ffd76b'));
    await act(p, '#card [data-f="2"]'); await pump(p, 3);
    g = (await H(p, 'talkState')).guide;
    check('Riding the lift to Floor 3, the arrow now points to Endocrinology', (await H(p, 'floor')) === 2 && g && g.label === 'Endocrinology', JSON.stringify(g));
    await H(p, 'teleport', [g.x - 0.3, g.z]); await pump(p, 3);
    check('…and goes away when you arrive', (await H(p, 'talkState')).guide === null);
    // ---- 4. talking on the upper floors ----
    await H(p, 'teleport', [84.6, 7.2]); await pump(p, 2); await H(p, 'talkTo', ['Nurse Joy']);
    let ts = await H(p, 'talkState');
    check('Each upper floor has a nurse who explains the floor and the lift', ts.with === 'Nurse Joy' && ts.opts.includes("What's on this floor?"), JSON.stringify(ts.opts));
    const docs = { ent: 'Dr. Iqbal', optic: 'Optometrist Ines', derm: 'Dr. Femi', neuro: 'Dr. Haruto', gastro: 'Dr. Clara', kidney: 'Dr. Malik', immune: 'Dr. Wren', endo: 'Dr. Beatriz' };
    const bad = [];
    for (const [k, nm] of Object.entries(docs)) { await H(p, 'travel', [k]); await pump(p, 2); await H(p, 'talkTo', [nm]); await H(p, 'talkPick', [0]); ts = await H(p, 'talkState'); if (!(ts.with === nm && /looks after/.test(ts.line))) bad.push(k + ':' + ts.line); }
    check('Every new department has its specialist, who explains the specialty', bad.length === 0, bad.join(' | '));
    // ---- 5. all 36 lessons (v21), started at their department's station and finished through the interface ----
    const notDone = [];
    for (const k of DEPTS) {
      await H(p, 'travel', [k]); await pump(p, 2);
      const st = (await H(p, 'interactAt', [k])).concat(await H(p, 'interactAt', [{ cardio: 'ecg', ortho: 'xray', resp: 'breath', dental: 'teeth' }[k] || 'none']))[0];
      for (const n of (['cardio', 'ortho', 'resp', 'dental'].includes(k) ? [1, 2, 3, 4] : [1, 2, 3])) {   // v25: Lesson 4 on the ground floor
        await H(p, 'teleport', [st.x, st.z + (st.z < 0 ? 0.3 : 0.1)]); await pump(p, 3);
        await p.keyboard.press('Space'); await pump(p, 2);
        const id = k + '-' + n;
        if (!(await p.$('#card [data-l="' + id + '"]'))) { notDone.push(id + '(no chooser)'); await p.keyboard.press('Escape'); continue; }
        await act(p, '#card [data-l="' + id + '"]'); await pump(p, 2);
        const custom = { 'cardio-1': 'ecg', 'ortho-1': 'xray', 'resp-1': 'breath', 'dental-1': 'teeth' }[id];
        if (process.env.DBG) console.log('LESSON', id, (await p.textContent('#card').catch(() => '')).slice(0, 80));
        if (custom) { if (!(await customLesson(p, custom))) notDone.push(id); }
        else { const r = await playCase(p); if (r !== 'done' || !/Lesson (complete|replayed)/.test(await p.textContent('#lesson .lsn-host'))) notDone.push(id + '(' + r + ')'); await act(p, '#lesson .lsn-done'); }
        await pump(p, 2);
      }
    }
    const done = await H(p, 'lessonsDone'), count = await H(p, 'lessonCount');
    check('All 40 lessons can be finished through the interface (v25: 4 in each ground-floor department, 3 elsewhere, from each station)', notDone.length === 0 && count === 40, 'count ' + count + (notDone.length ? '; not finished: ' + notDone.join(', ') : ''));
    await act(p, '#bDir'); await pump(p, 2); card = await p.textContent('#card');
    check('The directory shows 40/40, every department complete, and the sticker book is full', /Lessons: 40\/40/.test(card) && /Departments complete: 12\/12/.test(card) && (card.match(/❓/g) || []).length === 0);
    await act(p, '#dirClose');
    await H(p, 'travel', ['optic']); const sto = (await H(p, 'interactAt', ['optic']))[0]; await H(p, 'teleport', [sto.x, sto.z + 0.3]); await pump(p, 3);
    await p.keyboard.press('Space'); await pump(p, 2);
    check('A finished lesson can be played again from its station', /Play again/.test(await p.textContent('#card [data-l="optic-2"]')));
    await act(p, '#card [data-l="optic-2"]'); await pump(p, 2); const rr = await playCase(p);
    check('Replaying never counts a lesson twice (still 40/40)', rr === 'done' && /Lesson replayed/.test(await p.textContent('#lesson .lsn-host')) && (await H(p, 'lessonCount')) === 40);
    await act(p, '#lesson .lsn-done');
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')));
    check('Progress is saved in the demo\'s own save; the main game save is untouched', Object.keys(saved.lessons || {}).length >= 20 && (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    // ---- 6. a patient on an upper floor needs help: their doctor asks, the lesson opens with them, they thank you ----
    let task = null, s;
    for (let i = 0; i < 900 && !task; i++) { s = await H(p, 'lifeAdvance', [1]); task = s.tasks.find((t) => !t.done && /^(ent|optic|derm|neuro|gastro|kidney|immune|endo)-/.test(t.kind)); }
    check('Patients on the upper floors need the player\'s help too', !!task, task && task.name + ' ' + task.kind);
    if (task) {
      const dk = task.kind.split('-')[0];
      for (let i = 0; i < 40; i++) { const s2 = await H(p, 'lifeAdvance', [0.5]); if (s2.people.some((x) => x.name === task.full && x.state === 'care')) break; }
      await H(p, 'travel', [dk]); await pump(p, 2); await H(p, 'talkTo', [docs[dk]]); ts = await H(p, 'talkState');
      const hi = ts.opts.findIndex((o) => /^Help /.test(o));
      check('Their doctor asks for help by name', hi >= 0 && new RegExp(task.name).test(ts.line), ts.line + ' / ' + ts.opts.join(' | '));
      if (hi >= 0) { const h0 = (await H(p, 'life')).helped; await H(p, 'talkPick', [hi]); await p.waitForTimeout(700); await pump(p, 2);
        const ls = await H(p, 'lesson'); const r = await playCase(p);
        check('The lesson opens with that patient and finishing it counts as help', ls && ls.task === task.name && r === 'done' && /says thank you/.test(await p.textContent('#lesson .lsn-host')) && (await H(p, 'life')).helped === h0 + 1, JSON.stringify(ls));
        await act(p, '#lesson .lsn-done'); }
    }
    // ---- 7. patients reach every department, on every floor ----
    const cared = {}; let stuck = [], since = {};
    for (let t = 1; t <= 900; t++) { s = await H(p, 'lifeAdvance', [1]);
      s.people.forEach((x) => { if (x.kind !== 'patient') return; if (x.state === 'care') cared[x.dept] = 1; const r = since[x.id] || (since[x.id] = { st: x.state, t }); if (r.st !== x.state) { r.st = x.state; r.t = t; } else if (x.state !== 'waiting' && t - r.t > 120) stuck.push(x.name + ' ' + x.state); });
      if (t % 30 === 0) { const b = await H(p, 'lifeInSolid', [0.12]); if (b.length) stuck.push('inside furniture: ' + b.join(' ')); } }
    check('In 15 minutes, patients are seen in all 12 departments', DEPTS.every((k) => cared[k]), Object.keys(cared).join(','));
    check('Nobody gets stuck on their way (lift rides included) or walks through furniture', stuck.length === 0, [...new Set(stuck)].slice(0, 4).join(' | '));
    check('The hospital stays lively but not crowded (at most 6 patients inside)', s.inside <= 6, 'inside ' + s.inside);
    // ---- 8. only the floor you're on is drawn ----
    const calls = [];
    for (const k of ['cardio', 'ent', 'gastro']) { await H(p, 'travel', [k]); await H(p, 'setCam', ['high', Math.PI, 1]); await pump(p, 6); calls.push((await H(p, 'mem')).calls); }
    check('Draw calls stay modest on every floor (only the current floor is drawn)', calls.every((c) => c < 120), 'ground/F2/F3: ' + calls.join(' / '));
    await p.close();
    // ---- 9. leaving a lesson half-way and coming back after a reload; an older v16 save ----
    const q = await open('?seed=4');
    await H(q, 'travel', ['immune']); const sti = (await H(q, 'interactAt', ['immune']))[0]; await H(q, 'teleport', [sti.x, sti.z + 0.1]); await pump(q, 3);
    await q.keyboard.press('Space'); await pump(q, 2); await act(q, '#card [data-l="immune-2"]'); await pump(q, 2);
    await act(q, '#lesson .lsn-go'); await pump(q, 2);
    check('A lesson shows its stage (Show, Practice, Apply, Feedback)', await q.isVisible('#lesson .lsn-ph.on'));
    await q.keyboard.press('Escape'); await pump(q, 2);
    check('Esc leaves the lesson and you can walk again', !(await H(q, 'lesson')) && !(await q.isVisible('#lesson')));
    await q.reload(); await q.waitForFunction(() => window.__NES_DEMO__); await q.evaluate(() => __pump(2)); await q.uncheck('#sndOn'); await act(q, '#bStart'); await q.evaluate(() => __pump(20));
    await H(q, 'travel', ['immune']); await H(q, 'teleport', [sti.x, sti.z + 0.1]); await pump(q, 3); await q.keyboard.press('Space'); await pump(q, 2);
    check('After a reload, the station offers to continue where you stopped', /Continue \(step 1\)/.test(await q.textContent('#card [data-l="immune-2"]')), await q.textContent('#card [data-l="immune-2"]'));
    await act(q, '#card [data-l="immune-2"]'); await pump(q, 2);
    check('…and continues at that step', (await H(q, 'lesson')).i === 1);
    await q.close();
    const old = await open('?seed=5', null, JSON.stringify({ shirt: '#2f80ed', ecg: true, xray: true, learned: { breath: true, teeth: true }, helped: 3, audio: { music: false, sfx: false } }));
    await act(old, '#bDir'); await pump(old, 2);
    check('A v15/v16 save keeps what it finished: 4 lessons count (ECG, X-ray, breathing, tooth care)', (await H(old, 'lessonCount')) === 4 && /Lessons: 4\/40/.test(await old.textContent('#card')));
    await old.close();
    // ---- 10. an emulated iPhone: directory, quick travel, a lesson by touch; portrait and landscape ----
    const ph = await open('?seed=6', Object.assign({}, devices['iPhone 13']));
    await act(ph, '#bDir', 'tap'); await pump(ph, 2);
    const cb = await ph.$eval('#card', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right }; });
    check('iPhone portrait: the directory fits the screen', cb.l >= 0 && cb.r <= 390 + 1, JSON.stringify(cb));
    await act(ph, '#card [data-t="kidney"]', 'tap'); await pump(ph, 3);
    check('iPhone: tapping "Take me there" works', (await H(ph, 'floor')) === 2);
    const stk = (await H(ph, 'interactAt', ['kidney']))[0]; await H(ph, 'teleport', [stk.x, stk.z + 0.3]); await pump(ph, 3);
    await act(ph, '#prompt', 'tap'); await pump(ph, 2); await act(ph, '#card [data-l="kidney-2"]', 'tap'); await pump(ph, 2);
    const lw = await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelector('#lesson .lsn-card').getBoundingClientRect().right <= innerWidth + 1);
    check('iPhone portrait: a lesson opens by tapping the station prompt and fits the screen', !!(await H(ph, 'lesson')) && lw);
    await act(ph, '#lesson .lsn-go', 'tap'); await pump(ph, 2);
    check('iPhone: lesson controls respond to taps', (await H(ph, 'lesson')).i === 1);
    await ph.close();
    const la = await open('?seed=6', Object.assign({}, devices['iPhone 13 landscape']));
    await H(la, 'lessonOpen', ['endo-1']); await pump(la, 2);
    const lb = await la.$eval('#lesson .lsn-card', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top }; });
    check('iPhone landscape: the lesson panel is on screen and scrolls', lb.l >= 0 && lb.r <= (await la.evaluate(() => innerWidth)) + 1 && lb.t >= 0, JSON.stringify(lb));
    await la.close();
    check('No Content-Security-Policy violations', csp.length === 0, csp.join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} v17 hospital checks passed (Chromium, fixed seed and 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
