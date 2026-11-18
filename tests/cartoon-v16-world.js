'use strict';
// Browser checks for LD NESv16 in cartoon-demo.html: the Respiratory and Dentistry wings, four departments in the patient
// flow, talking to anyone (keyboard, tap on an emulated iPhone, mouse/prompt), and the new show -> practise -> use
// activities (peak flow; tooth care), including picking up an unfinished activity where you left it.
// Headless Chromium via Playwright, served with the exact _headers CSP, fixed seed and fixed 60 fps clock.
// Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v16-world.js        (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(q, ctxOpts) {
    const ctx = await browser.newContext(ctxOpts || { viewport: { width: 900, height: 600 } });
    const page = await ctx.newPage();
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
    await page.uncheck('#sndOn');
    await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  async function hold(p, code, frames) { await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keydown', { code: c })), code); await pump(p, frames); await p.evaluate((c) => window.dispatchEvent(new KeyboardEvent('keyup', { code: c })), code); }
  try {
    const p = await open('?seed=3');
    // ---- 1. walking into the new wings through their doorways (real keys) ----
    await H(p, 'teleport', [-6.2, 7.45]); await H(p, 'setCam', ['high', Math.PI / 2, 1]); await pump(p, 4);
    await hold(p, 'KeyW', 150);
    let q = await H(p, 'pos');
    check('Walking west through the new doorway takes you into Respiratory', q.x < -8.6 && q.z > 3 && q.z < 10, 'x ' + q.x.toFixed(2) + ' z ' + q.z.toFixed(2));
    await H(p, 'teleport', [6.2, 3.0]); await H(p, 'setCam', ['high', -Math.PI / 2, 1]); await pump(p, 4);
    await hold(p, 'KeyW', 150);
    q = await H(p, 'pos');
    check('Walking east through the new doorway takes you into Dentistry', q.x > 8.6 && q.z > 0 && q.z < 6.5, 'x ' + q.x.toFixed(2) + ' z ' + q.z.toFixed(2));
    await H(p, 'teleport', [-6.2, 4.6]); await H(p, 'setCam', ['high', Math.PI / 2, 1]); await pump(p, 4);
    await hold(p, 'KeyW', 120);
    q = await H(p, 'pos');
    check('The lobby wall beside the doorway is still solid', q.x > -8.0, 'x ' + q.x.toFixed(2));
    check('Walking routes in the new wings are clear of walls and furniture', (await H(p, 'lifeEdges', [0.22])).length === 0, JSON.stringify(await H(p, 'lifeEdges', [0.22])).slice(0, 200));
    // ---- 2. talking: keyboard, every kind of person, context, Dr. Ada stops ----
    await H(p, 'teleport', [-12.4, 4.0]); await H(p, 'setCam', ['high', Math.PI, 1]); await pump(p, 6);
    check('Standing next to Dr. Noor, the prompt offers to talk to her', (await H(p, 'nearUse')) === 'person:Dr. Noor' && /Talk to Dr\. Noor/.test(await p.textContent('#prompt')), await p.textContent('#prompt'));
    await p.keyboard.press('Space'); await pump(p, 2);
    let st = await H(p, 'talkState');
    check('Space opens a conversation panel with her name, role and choices', st.with === 'Dr. Noor' && /Respiratory/.test(st.role) && st.opts.length >= 3 && await p.isVisible('#talk') && /Dr\. Noor/.test(await p.textContent('#talkWho')), JSON.stringify(st));
    await p.keyboard.press('Digit1'); await pump(p, 2);
    st = await H(p, 'talkState');
    check('Number keys choose an answer; the doctor introduces her specialty and career', /lung doctor/.test(st.line), st.line);
    const before = await H(p, 'pos'); await hold(p, 'KeyS', 20); const after = await H(p, 'pos');
    check('You can still walk while the conversation is open', Math.hypot(after.x - before.x, after.z - before.z) > 0.2);
    await H(p, 'teleport', [-6, 8]); await pump(p, 3);
    check('Walking away ends the conversation (it never traps you)', (await H(p, 'talkState')).with === null && !(await p.isVisible('#talk')));
    const ada = await H(p, 'roamer'); await H(p, 'teleport', [ada.x + 0.9, ada.z]); await pump(p, 2);
    await H(p, 'talkTo', ['Dr. Ada']); const a1 = await H(p, 'roamer'); await pump(p, 90); const a2 = await H(p, 'roamer');
    check('Dr. Ada stops her rounds to talk to you', Math.hypot(a1.x - a2.x, a1.z - a2.z) < 0.05 && /Cardiology/.test((await H(p, 'talkState')).role), 'moved ' + Math.hypot(a1.x - a2.x, a1.z - a2.z).toFixed(2) + ' m');
    await p.keyboard.press('Escape'); await pump(p, 2);
    check('Escape closes the conversation', (await H(p, 'talkState')).with === null);
    await pump(p, 60);
    check('After the chat, Dr. Ada goes back to her rounds', Math.hypot((await H(p, 'roamer')).x - a2.x, (await H(p, 'roamer')).z - a2.z) > 0.3);
    // a busier hospital: everyone you can see can talk
    await H(p, 'lifeAdvance', [150]); await pump(p, 4);
    const all = await H(p, 'whoCanTalk'), roles = new Set(all.map((x) => x.role.split(' ·')[0]));
    check('Every kind of person can be talked to: patients, families, nurses, doctors, reception', ['Patient', 'Family', 'Nurse', 'Doctor', 'Reception'].every((r) => roles.has(r)), [...roles].join(', '));
    const firsts = [];
    for (const c of all) { if (await H(p, 'talkTo', [c.name])) { const s = await H(p, 'talkState'); firsts.push(s.line); if (!s.line || s.opts.length < 1) check('Conversation for ' + c.name, false, JSON.stringify(s)); } }
    const distinct = new Set(firsts).size;
    check('Conversations are not all the same (most opening lines differ)', distinct >= Math.ceil(firsts.length * 0.75), distinct + ' different of ' + firsts.length);
    await H(p, 'talkTo', ['Nurse Kofi']); st = await H(p, 'talkState');
    const whereI = st.opts.indexOf('Where is…?');
    await H(p, 'talkPick', [whereI]); st = await H(p, 'talkState');
    if (st.opts[0] === 'Ground floor') { await H(p, 'talkPick', [0]); st = await H(p, 'talkState'); }   // v17: twelve departments, so reception asks which floor first
    check('Reception helps you find departments', st.opts.join('|') === 'Cardiology|Orthopedics|Respiratory|Dentistry', st.opts.join('|'));
    await H(p, 'talkPick', [3]); st = await H(p, 'talkState');
    check('…and an arrow shows the way (to Dentistry)', st.guide && st.guide.label === 'Dentistry' && /green doorway/.test(st.line), JSON.stringify(st.guide));
    await H(p, 'teleport', [st.guide.x - 0.5, st.guide.z]); await pump(p, 3);
    check('The arrow goes away when you get there', (await H(p, 'talkState')).guide === null);
    // a waiting patient: why they came, about them, a question about their visit (gentle retry)
    let s = await H(p, 'life'), wp = s.people.find((x) => x.kind === 'patient' && x.state === 'waiting');
    for (let i = 0; i < 600 && !wp; i++) { s = await H(p, 'lifeAdvance', [1]); wp = s.people.find((x) => x.kind === 'patient' && x.state === 'waiting'); }   // v17: 12 departments, so waits are short
    await H(p, 'teleport', [wp.x + 1.0, wp.z]); await pump(p, 2);
    await H(p, 'talkTo', [wp.name]); st = await H(p, 'talkState');
    check('A waiting patient chats and offers topics', /Patient/.test(st.role) && st.opts.includes('Why are you here today?') && st.opts.includes('Any questions about your visit?'), JSON.stringify(st));
    await H(p, 'talkPick', [st.opts.indexOf('Why are you here today?')]); st = await H(p, 'talkState');
    const reason = s.people.find((x) => x.name === wp.name); check('They explain why they came', st.line.length > 10, st.line);
    await H(p, 'talkPick', [st.opts.indexOf('Any questions about your visit?')]); st = await H(p, 'talkState');
    check('They ask you a question about their examination, with two answers', /\?/.test(st.line) && st.opts.length === 2, st.line + ' / ' + st.opts.join(' | '));
    await H(p, 'talkPick', [0]); let s0 = await H(p, 'talkState');
    if (/Try another/.test(s0.line)) { await H(p, 'talkPick', [1]); s0 = await H(p, 'talkState'); }
    check('A wrong answer gets a gentle "try another", the right one a happy reply', !/Try another/.test(s0.line) && s0.line.length > 5, s0.line);
    const stateBefore = (await H(p, 'life')).people.find((x) => x.name === wp.name).state;
    await H(p, 'talkTo', [wp.name]); s = await H(p, 'lifeAdvance', [180]);
    const wpNow = s.people.find((x) => x.name === wp.name);
    check('Talking never holds up the patient\'s visit (their day carries on)', !wpNow || wpNow.state !== stateBefore, stateBefore + ' -> ' + (wpNow ? wpNow.state : 'gone home'));
    await p.keyboard.press('Escape'); await pump(p, 2);
    // ---- 2b. the player stands in the narrow gap in front of the waiting chairs for 5 minutes: the hospital keeps flowing ----
    await H(p, 'teleport', [-6.05, 4.9]); await pump(p, 3);
    const d0 = (await H(p, 'life')).departures, calledSince = {}; let longCall = 0, nearest = 9;
    for (let t = 1; t <= 300; t++) { const ss = await H(p, 'lifeAdvance', [1]);
      ss.people.forEach((x) => { if (x.state === 'called') { calledSince[x.id] = calledSince[x.id] || t; longCall = Math.max(longCall, t - calledSince[x.id]); } else delete calledSince[x.id];
        if (x.walking && !x.seated && t > 3) nearest = Math.min(nearest, Math.hypot(x.x + 6.05, x.z - 4.9)); }); }
    const d1 = (await H(p, 'life')).departures;
    check('Standing in front of the waiting chairs never stalls the hospital (people get past, politely)', d1 - d0 >= 8 && longCall <= 90, (d1 - d0) + ' went home in 5 min; longest walk after being called ' + longCall + ' s');
    check('…and nobody walks through the player while getting past', nearest >= 0.45, 'closest ' + nearest.toFixed(2) + ' m');
    // ---- 3. Dentistry: a patient's tooth care via Dr. Lena, start to finish ----
    let tt = null; for (let i = 0; i < 900 && !tt; i++) { s = await H(p, 'lifeAdvance', [1]); tt = s.tasks.find((x) => x.kind === 'teeth' && !x.done); }
    if (!tt && process.env.DBG) console.log('NO TEETH', s.t, JSON.stringify(s.tasks), s.people.map((x) => x.name + '/' + x.dept + '/' + x.state + '@' + x.x + ',' + x.z).join(' '), JSON.stringify(await H(p, 'pos')));
    check('A Dentistry patient needs help with tooth care', !!tt, tt && tt.name);
    if (tt) {
      for (let i = 0; i < 20; i++) { s = await H(p, 'lifeAdvance', [0.5]); if (s.staff.lena && Math.hypot(s.staff.lena.x - 11.9, s.staff.lena.z - 1.6) < 0.3) break; }
      await H(p, 'teleport', [11.0, 1.6]); await pump(p, 2);
      await H(p, 'talkTo', ['Dr. Lena']); st = await H(p, 'talkState');
      check('Dr. Lena asks for your help, by the patient\'s name', new RegExp(tt.name).test(st.line) && st.opts.some((o) => /^Help /.test(o)), st.line + ' / ' + st.opts.join(' | '));
      await H(p, 'talkPick', [st.opts.findIndex((o) => /^Help /.test(o))]); await p.waitForTimeout(700); await pump(p, 2);
      check('Choosing "Help" opens the patient\'s tooth care activity (step 1: show)', new RegExp(tt.name + "'s tooth care").test(await p.textContent('#card h2')) && /Step 1 of 4/.test(await p.textContent('#card')), await p.textContent('#card h2'));
      for (const k of ['enamel', 'dentin', 'pulp', 'root']) await p.click('#card [data-k="' + k + '"]');
      check('Show: tapping each layer explains it (enamel, dentin, pulp, root)', /Root: holds the tooth/.test(await p.textContent('#card')) && !(await p.isDisabled('#t1Next')));
      await p.click('#t1Next'); for (let i = 0; i < 3; i++) await p.click('#t2More');
      check('Show: plaque + sugar → acid → cavity, one step at a time', /= cavity/.test(await p.textContent('#card')));
      await p.click('#t2Next');
      check('Practise: brushing starts with plaque on every part of the mouth', await p.isDisabled('#t3Next'));
      for (let z = 0; z < 5; z++) for (let i = 0; i < 3; i++) await p.click('#card [data-b="' + z + '"]');
      check('Practise: brushing every surface (and the tongue) unlocks the last step', !(await p.isDisabled('#t3Next')) && /Every surface brushed/.test(await p.textContent('#t3Note')));
      await p.click('#t3Next');
      await p.click('#card [data-h="2"][data-bin="protect"]');
      check('Use it: a wrong sort gets "think again" with the reason', /Think again/.test(await p.textContent('#t4Note')));
      for (const [h, bin] of [[0, 'protect'], [1, 'protect'], [2, 'feed'], [3, 'feed']]) await p.click('#card [data-h="' + h + '"][data-bin="' + bin + '"]');
      await p.click('#t4Done'); await pump(p, 2);
      check('Finishing thanks the patient and counts as help', /says thank you/.test(await p.textContent('#card')) && (await H(p, 'life')).helped === 1);
      await p.click('#aClose'); await H(p, 'lifeAdvance', [8]);
      await H(p, 'talkTo', ['Dr. Lena']);
      check('Dr. Lena thanks you afterwards', new RegExp('Thank you for helping ' + tt.name).test((await H(p, 'talkState')).line), (await H(p, 'talkState')).line);
      await p.keyboard.press('Escape');
    }
    // ---- 4. Respiratory: the peak flow station (practice) start to finish, by keys and buttons ----
    await H(p, 'teleport', [-10.6, 5.0]); await pump(p, 3);
    check('At the peak flow station, the prompt offers the practice', (await H(p, 'nearUse')) === 'breath', await H(p, 'nearUse'));
    await p.keyboard.press('Space'); await pump(p, 2); await p.click('#card [data-l="resp-1"]'); await pump(p, 2);   // v17: stations open the department's lessons; Lesson 1 is this activity
    check('Show: the breathing model opens (step 1)', /breathing check practice/.test(await p.textContent('#card h2')) && await p.isDisabled('#b1Next'));
    await p.focus('#lungSl'); await p.keyboard.press('Home'); await p.keyboard.press('End');
    check('Show: moving the model to breathe out and in explains the diaphragm', /diaphragm moves down/.test(await p.textContent('#lungNote')) && !(await p.isDisabled('#b1Next')), await p.textContent('#lungNote'));
    await p.click('#b1Next');
    check('Show: what a peak flow meter measures', /hard, fast blow/.test(await p.textContent('#card')));
    await p.click('#b2Next'); await p.click('#pfBlow');
    check('Practise: blowing without resetting the marker gets a reminder', /Reset the marker to zero first/.test(await p.textContent('#pfNote')));
    for (let i = 0; i < 3; i++) { await p.click('#pfReset'); await p.click('#pfBlow'); }
    check('Practise: three good tries are recorded', /Try 3: 75%/.test(await p.textContent('#tries')) && !(await p.isDisabled('#b3Next')), await p.textContent('#tries'));
    await p.click('#b3Next'); await p.click('#card [data-v="72"]');
    check('Use it: picking a lower try is gently corrected', /biggest number/.test(await p.textContent('#b4Note')));
    await p.click('#card [data-v="78"]'); await p.click('#b4Next');
    await p.click('#card [data-z="green"]');
    check('Use it: the wrong zone says why', /between 50 and 79/.test(await p.textContent('#b5Note')));
    await p.click('#card [data-z="yellow"]'); await p.click('#b5Done'); await pump(p, 2);
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('littleDoctors.cartoonDemo.v1')));
    check('Finishing the practice is saved in the demo\'s own save (practice is not counted as helping a patient)', /Breathing check done/.test(await p.textContent('#card')) && saved.learned && saved.learned.breath === true && saved.helped === (tt ? 1 : 0));
    await p.click('#aClose');
    // ---- 5. coming back to an unfinished activity ----
    await H(p, 'teleport', [10.3, 2.0]); await pump(p, 3);
    await p.keyboard.press('Space'); await pump(p, 2); await p.click('#card [data-l="dental-1"]'); await pump(p, 2);   // v17: stations open the department's lessons; Lesson 1 is this activity
    for (const k of ['enamel', 'dentin', 'pulp', 'root']) await p.click('#card [data-k="' + k + '"]');
    await p.click('#t1Next'); await p.click('#tBack'); await pump(p, 2);
    await p.keyboard.press('Space'); await pump(p, 2); await p.click('#card [data-l="dental-1"]'); await pump(p, 2);   // v17: stations open the department's lessons; Lesson 1 is this activity
    check('Leaving an activity and coming back picks up where you were (step 2 of 4)', /Step 2 of 4/.test(await p.textContent('#card')) && /remembers/.test(await p.textContent('#card')));
    await p.click('#tBack');
    check('The main game save is untouched', (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    await p.close();
    // ---- 6. an emulated iPhone: tap a person to talk; the panel fits the screen ----
    const ph = await open('?seed=5', Object.assign({}, devices['iPhone 13']));
    await H(ph, 'lifeAdvance', [3]);
    await H(ph, 'teleport', [-5.0, 2.5]); await H(ph, 'setCam', ['high', Math.PI, 1]); await pump(ph, 40);
    const sam = (await H(ph, 'whoCanTalk')).find((x) => x.name === 'Nurse Sam');
    await H(ph, 'teleport', [sam.x + 0.2, sam.z + 1.3]); await pump(ph, 40);
    const sp = await H(ph, 'screenOf', [sam.x, 1.0, sam.z]);
    await ph.touchscreen.tap(sp.x, sp.y); await pump(ph, 3);
    st = await H(ph, 'talkState');
    check('iPhone (emulated): tapping Nurse Sam opens a conversation', st.with === 'Nurse Sam', JSON.stringify(st).slice(0, 160) + ' tap at ' + Math.round(sp.x) + ',' + Math.round(sp.y));
    const tb = await ph.$eval('#talk', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    const jb = await ph.$eval('#joy', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    check('iPhone portrait: the conversation panel fits and doesn\'t cover the joystick', tb.l >= 0 && tb.r <= 390 + 1 && (tb.b <= jb.t || tb.l >= jb.r), JSON.stringify(tb) + ' joy ' + JSON.stringify(jb));
    const ob = await ph.$('#talkOpts button'); await ob.tap(); await pump(ph, 2);
    check('iPhone (emulated): tapping an answer works', /Nurses look after patients/.test((await H(ph, 'talkState')).line), (await H(ph, 'talkState')).line);
    check('iPhone portrait: no sideways scrolling', await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await ph.close();
    const land = await open('?seed=5', Object.assign({}, devices['iPhone 13 landscape']));
    await H(land, 'teleport', [4.6, 7.2]); await pump(land, 2); await H(land, 'talkTo', ['Nurse Kofi']); await pump(land, 2);
    const lb = await land.$eval('#talk', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    const vw = await land.evaluate(() => innerWidth), vh = await land.evaluate(() => innerHeight);
    check('iPhone landscape: the panel is on screen', lb.l >= 0 && lb.r <= vw + 1 && lb.t >= 0 && lb.b <= vh + 1, JSON.stringify(lb) + ' in ' + vw + 'x' + vh);
    await land.close();
    check('No Content-Security-Policy violations', csp.length === 0, csp.join(' | '));
    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  console.log(`${checks - failed}/${checks} v16 world checks passed (Chromium, fixed seed and 60 fps clock, served with the _headers CSP). Real phones and Safari are separate.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
