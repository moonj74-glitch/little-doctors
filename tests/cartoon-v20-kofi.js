'use strict';
// Browser checks for the v20 build (LD NESv27): Nurse Kofi greets a brand-new player and can walk them to Zoe.
// Same harness as cartoon-v19-next.js: headless Chromium via Playwright, the exact _headers CSP, fixed seed, fixed 60 fps
// clock. Real keys and clicks for the choices being judged; the __NES_DEMO__ hooks read state and stand the player somewhere.
// Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v20-kofi.js         (needs Playwright with its Chromium; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: this browser check needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(ctxOpts, demoSave, name) {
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
    await page.goto(base + '?seed=3', { timeout: 90000 });
    await page.waitForFunction(() => window.__NES_DEMO__);
    await page.evaluate(() => __pump(2));
    if (name) await page.fill('#pName', name);
    await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  const key = (p, code) => p.evaluate((c) => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c })); }, code);
  const subs = (p) => p.evaluate(() => document.querySelector('#subs').textContent);
  const settle = async (p) => { await p.waitForTimeout(600); await pump(p, 4); };   // a chosen answer acts after 0.45 s (real time)
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  try {
    // ================= 1. a brand-new player is greeted =================
    let p = await open(null, null, 'Robin');
    let t = await H(p, 'talkState'), k = await H(p, 'kofi');
    check('A new player is greeted by Nurse Kofi in the talk box when they press START', t.with === 'Nurse Kofi' && /Hello, Dr\. Robin! I'm Nurse Kofi/.test(t.line) && /Shall I walk you there\?/.test(t.line), t.line);
    check('Two answers: a walk, or by myself (plus Bye)', t.opts[0] === 'Yes please, walk with me!' && t.opts[1] === "I'll find Zoe by myself", JSON.stringify(t.opts));
    check('The yellow arrow already points at Zoe; Kofi is at his desk', t.guide && t.guide.label === 'Zoe' && k.state === 'off' && !k.away, JSON.stringify(k));
    const pos0 = await H(p, 'pos');
    check('The view turns to Kofi', Math.abs(Math.atan2(4.6 - pos0.x, 9.25 - pos0.z) - pos0.yaw) < 0.05, JSON.stringify(pos0));
    check('The welcome buttons are on screen and finger-sized', await p.evaluate(() => [...document.querySelectorAll('#talk .talkopt')].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 40 && r.bottom <= innerHeight && r.width > 0; })));

    // ================= 2. "Yes please" with a real key: Kofi leads =================
    await key(p, 'Digit1'); await pump(p, 2);
    t = await H(p, 'talkState');
    check('Key 1 picks the walk: "Great! Follow me."', t.line === 'Great! Follow me.', t.line);
    await settle(p);
    k = await H(p, 'kofi'); t = await H(p, 'talkState');
    check('The talk box closes and Kofi leaves his desk with a yellow marker over him', !t.with && k.state === 'lead' && k.away && k.marker && Math.abs(k.marker.x - k.x) < 0.2, JSON.stringify(k));
    check('He says "Follow me to Cardiology, the heart room!" with a heart over him', /Follow me to Cardiology, the heart room!/.test(await subs(p)) && k.said.includes('❤️ To Cardiology!'), await subs(p));
    const reg0 = k.registering;
    // stand still (you are standing on his way: he steps round you), he goes ahead, then waits for you
    await H(p, 'lifeAdvance', [12]); await pump(p, 2);
    k = await H(p, 'kofi'); let me = await H(p, 'pos');
    check('If you stay behind, he waits about 4.5 m ahead (he does not go on alone)', k.state === 'lead' && dist(k, me) > 4.2 && dist(k, me) < 5.4, 'gap ' + dist(k, me).toFixed(2));
    const kStill = { x: k.x, z: k.z }; await H(p, 'lifeAdvance', [3]); k = await H(p, 'kofi');
    check('...and stays put while waiting', dist(k, kStill) < 0.05);
    check('...saying "I\'m right here! Come on over!" once, not again and again', k.said.filter((x) => /right here/.test(x)).length === 1, JSON.stringify(k.said));
    // follow him: stand 1.4 m behind him on his way, as a child walking after him would
    let solid = 0, steps = 0, maxGap = 0, prev = { x: k.x, z: k.z };
    for (; steps < 400 && k.state === 'lead'; steps++) {
      const dx = k.x - prev.x, dz = k.z - prev.z, L = Math.hypot(dx, dz) || 1;
      if (Math.hypot(dx, dz) > 0.001) await H(p, 'teleport', [k.x - dx / L * 1.4, k.z - dz / L * 1.4]);
      else { const m0 = await H(p, 'pos'), gx = k.x - m0.x, gz = k.z - m0.z, G = Math.hypot(gx, gz) || 1; if (G > 1.4) await H(p, 'teleport', [k.x - gx / G * 1.4, k.z - gz / G * 1.4]); }   // he is waiting: walk up to him
      prev = { x: k.x, z: k.z }; await H(p, 'lifeAdvance', [0.1]); k = await H(p, 'kofi'); if (k.solid) solid++;
      me = await H(p, 'pos'); maxGap = Math.max(maxGap, dist(k, me));
    }
    check('Walked with, he reaches Cardiology\'s door', k.state === 'arrive' && dist(k, { x: k.wait[0], z: k.wait[1] }) < 0.6, JSON.stringify(k) + ' after ' + steps + ' steps');
    check('He never walks inside a wall or furniture', solid === 0, solid + ' frames inside');
    check('Check-ins waited while he was away (nobody new at the desk)', k.registering <= reg0, 'before ' + reg0 + ', now ' + k.registering);
    check('He tells you what to do in simple words (keyboard: Space)', /Here we are! See the yellow circle by Zoe\? Go stand there! Then press Space to meet her\./.test(await subs(p)), await subs(p));
    // go to Zoe's ring: he says good luck and walks home
    const g = (await H(p, 'talkState')).guide;
    await H(p, 'teleport', [g.x, g.z]); await pump(p, 10);
    k = await H(p, 'kofi');
    check('When you reach Zoe: "You found Zoe! Great job, Dr. Robin! I\'ll be at the front desk if you need me." and he heads back', k.state === 'return' && /You found Zoe! Great job, Dr\. Robin! I'll be at the front desk if you need me\./.test(await subs(p)), JSON.stringify(k) + ' ' + await subs(p));
    check('His speech bubbles always have words (never a lone 💬): "Great job!"', k.said.includes('Great job!') && !k.said.slice(k.said.indexOf('❤️ To Cardiology!')).includes('💬'), JSON.stringify(k.said));
    for (let i = 0; i < 80 && k.away; i++) { await H(p, 'lifeAdvance', [0.5]); k = await H(p, 'kofi'); }
    check('He gets back to his desk', !k.away && k.state === 'off' && Math.abs(k.x - 4.6) < 0.01 && Math.abs(k.z - 9.25) < 0.01, JSON.stringify(k));
    check('Check-ins start again once he is back', await (async () => { for (let i = 0; i < 60; i++) { if ((await H(p, 'kofi')).registering > 0 || (await H(p, 'life')).queue === 0) return true; await H(p, 'lifeAdvance', [1]); } return false; })());
    check('"Meet Zoe" is still there to start the lesson in the room', (await H(p, 'rewards')).goal === true);
    const s1 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
    check('No new save fields apart from "welcomed" (v22)', Object.keys(s1).every((f) => ['shirt', 'look', 'name', 'audio', 'readAloud', 'welcomed'].includes(f)), Object.keys(s1).join(','));
    check('The original game\'s save is untouched', (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    await p.context().close();

    // ================= 3. "By myself" with a real click =================
    p = await open();
    t = await H(p, 'talkState');
    check('Without a name: "Hello! I\'m Nurse Kofi"', /^Hello! I'm Nurse Kofi/.test(t.line), t.line);
    await p.click('#talk .talkopt[data-i="1"]', { force: true }); await pump(p, 2);
    t = await H(p, 'talkState'); k = await H(p, 'kofi');
    check('"By myself": he points you to the arrow and stays at his desk', /Follow the yellow arrow through the red door/.test(t.line) && !k.away && t.guide && t.guide.label === 'Zoe', t.line);
    await key(p, 'Escape'); await pump(p, 2);
    check('Escape closes the chat', !(await H(p, 'talkState')).with);
    // later you ask him after all
    await H(p, 'teleport', [4.6, 7.6]); await pump(p, 4);
    await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2); t = await H(p, 'talkState');
    check('Until you meet Zoe, his chat offers "Walk me to Zoe" first', t.opts[0] === 'Walk me to Zoe', JSON.stringify(t.opts));
    await H(p, 'talkPick', [0]); await settle(p); k = await H(p, 'kofi');
    check('...and that starts the walk', k.state === 'lead' && k.away, JSON.stringify(k));
    // walk far away: he waits, checks in once, then goes back to the desk by himself (the day's clock run forward)
    await H(p, 'teleport', [-6, 5]); await pump(p, 4); await H(p, 'lifeAdvance', [16]);
    k = await H(p, 'kofi');
    check('Left behind, he waits and checks in once after 15 s', k.state === 'lead' && /I'm waiting for you! Come back to me, or follow the yellow arrow to Zoe\./.test(await subs(p)), await subs(p));
    await H(p, 'lifeAdvance', [31]); await pump(p, 2);
    k = await H(p, 'kofi');
    check('Left behind for 45 s, he gives up kindly and goes back to his desk', k.state === 'return' || (!k.away && k.state === 'off'), JSON.stringify(k));
    check('...pointing you to the yellow arrow', /Follow the yellow arrow to Zoe/.test(await subs(p)) || !k.away, await subs(p));
    await p.context().close();

    // ================= 4. walking off from the greeting =================
    p = await open();
    const st = await H(p, 'pos'); await H(p, 'teleport', [st.x - 6.5, st.z - 1]); await pump(p, 4);
    t = await H(p, 'talkState'); k = await H(p, 'kofi');
    check('Walking 6 m away from the greeting closes it ("Off you go!") and keeps the arrow', !t.with && /Off you go!/.test(await subs(p)) && t.guide && t.guide.label === 'Zoe' && !k.away, await subs(p));
    await p.context().close();

    // ================= 5. a returning player is not greeted =================
    p = await open(null, JSON.stringify({ firstDone: true, lessons: { 'cardio-2': '2026-11-14' } }));
    t = await H(p, 'talkState');
    check('A player who has met Zoe is not greeted again', !t.with);
    await H(p, 'teleport', [4.6, 7.6]); await pump(p, 4); await H(p, 'talkTo', ['Nurse Kofi']); await pump(p, 2);
    check('...and Kofi\'s chat has no "Walk me to Zoe"', !(await H(p, 'talkState')).opts.includes('Walk me to Zoe'));
    await p.context().close();

    // ================= 6. on a phone =================
    p = await open(devices['iPhone 13']);
    check('On an iPhone-sized screen the greeting\'s buttons fit and can be tapped', await p.evaluate(() => [...document.querySelectorAll('#talk .talkopt')].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 40 && r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0; })));
    await p.tap('#talk .talkopt[data-i="0"]', { force: true }); await settle(p);
    check('A tap on "Yes please" starts the walk', (await H(p, 'kofi')).state === 'lead');
    for (let i = 0; i < 300; i++) { const kk = await H(p, 'kofi'); if (kk.state !== 'lead') break; await H(p, 'teleport', [kk.x + 0.4, kk.z + 1.1]); await H(p, 'lifeAdvance', [0.2]); }
    check('On a touch screen he says "tap the circle"', /Then tap the circle to meet her\./.test(await subs(p)), await subs(p));
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v20 Kofi checks');
  process.exit(failed ? 1 : 0);
})();
