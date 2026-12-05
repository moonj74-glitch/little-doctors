'use strict';
// Checks for the v21 build (LD NESv31): the 12 third cases of the original game become Lesson 3 in every department (36 lessons).
// Part 1 needs only Node: every case in the 3D hospital is a byte-for-byte copy of the original game's case (index.html).
// Part 2 is a browser run (headless Chromium via Playwright, the exact _headers CSP, fixed seed, fixed 60 fps clock): each new
// lesson is played to the end through its panel, progress and stickers count 36, and older saves and backups still load.
// Not Safari, not a real phone, not a real GPU.
//   node tests/cartoon-v21-lessons.js       (needs Playwright with its Chromium for part 2; exit 2 if it is missing)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const root = path.join(__dirname, '..');
const { caseBlock } = require(path.join(root, 'tools', 'case-block.js'));
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const src = html.toString('utf8'), orig = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

// ---------------- part 1: the curriculum is the original game's own ----------------
const THIRD = { cardio: 'ella-blood', ortho: 'kai-ankle', resp: 'grace-pneumonia', dental: 'maisie-teeth', ent: 'ben-strep', optic: 'jada-pinkeye',
  derm: 'priya-knee', neuro: 'rosa-concussion', gastro: 'raj-appendix', kidney: 'mateo-dehydration', immune: 'olu-allergy', endo: 'tess-growing' };
const inGame = [...src.matchAll(/^    id:"([a-z]+-[a-z]+)", specialty:"([a-z]+)"/gm)].map((m) => ({ id: m[1], sp: m[2] }));
const differ = inGame.filter((c) => caseBlock(src, c.id) !== caseBlock(orig, c.id)).map((c) => c.id);
check('All ' + inGame.length + ' cases in the 3D hospital are exact copies of the original game\'s cases (words, answers, sources)', inGame.length === 36 && differ.length === 0, differ.join(' '));
const origOrder = [...orig.matchAll(/id:"([a-z]+-[a-z]+)", specialty:"([a-z]+)"/g)].map((m) => ({ id: m[1], sp: m[2] }));
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(src)[1]);
const usedBefore = LESSONS.filter((l) => l.n < 3 && l.case).map((l) => l.case);
check('Each new case is the case of its specialty that no lesson used before (ground floor: the third; the first case\'s topic is the cartoon activity)', Object.entries(THIRD).every(([sp, id]) => { const mine = origOrder.filter((c) => c.sp === sp).map((c) => c.id), left = mine.filter((x) => !usedBefore.includes(x)); return !usedBefore.includes(id) && (left.length === 1 ? left[0] === id : mine[2] === id); }));
check('40 lessons (v25): four in each ground-floor department, three in every other', LESSONS.length === 40 && Object.keys(THIRD).every((k) => LESSONS.filter((l) => l.dept === k).length === (['cardio', 'ortho', 'resp', 'dental'].includes(k) ? 4 : 3)));
const goal = (id) => /goal:"([^"]*)"/.exec(caseBlock(orig, id))[1];
const l3 = LESSONS.filter((l) => l.n === 3);
check('Every Lesson 3 plays its department\'s third case, whole (no steps left out)', l3.length === 12 && l3.every((l) => THIRD[l.dept] === l.case && !l.steps && !l.custom));
check('Each new lesson\'s description is the original case\'s own goal, word for word', l3.every((l) => l.blurb === goal(l.case)), l3.filter((l) => l.blurb !== goal(l.case)).map((l) => l.id).join(' '));
check('The original game is unchanged (MD5 34077cf6…)', require('node:crypto').createHash('md5').update(fs.readFileSync(path.join(root, 'index.html'))).digest('hex') === '34077cf60a8c1626d8a2fc87e0fc8444');

let pw;
try { pw = require('playwright'); } catch (e) { console.error('Playwright is not installed: part 2 needs it.'); process.exit(2); }
const { chromium, devices } = pw;
const headers = {};
fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/).forEach((l) => { const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(l); if (m) headers[m[1]] = m[2].trim(); });
const MAIN = JSON.stringify({ schema: 5, playerName: 'Avery', stars: 3, introDone: true });
const KEY = 'littleDoctors.cartoonDemo.v1';
const OLD24 = {}; LESSONS.filter((l) => l.n < 3).forEach((l) => { OLD24[l.id] = '2026-11-15'; });   // a v19 player who finished everything there was

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, Object.assign({ 'content-type': 'text/html; charset=utf-8' }, headers)); r.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/cartoon-demo.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [], csp = [];
  async function open(ctxOpts, demoSave) {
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
    await page.uncheck('#sndOn'); await page.click('#bStart'); await page.evaluate(() => __pump(20));
    return page;
  }
  const H = (p, f, a) => p.evaluate(([f, a]) => __NES_DEMO__[f](...(a || [])), [f, a]);
  const pump = (p, n) => p.evaluate((n) => __pump(n), n);
  async function act(p, sel, how) {
    await p.waitForSelector(sel, { state: 'visible', timeout: 15000 });
    await (how === 'tap' ? p.tap(sel, { force: true }) : p.click(sel, { force: true })); await pump(p, 1);
  }
  // plays the open case lesson as a stuck child would: Help, then the glowing control (as in the v17 and v19 tests)
  async function playCase(p) {
    const types = [];
    for (let k = 0; k < 400; k++) {
      const st = await H(p, 'lesson'); if (!st) return { r: 'closed', types }; if (st.type === 'feedback') return { r: 'done', types };
      if (types[types.length - 1] !== st.i + ':' + st.type) types.push(st.i + ':' + st.type);
      const did = await p.evaluate(() => { const box = document.querySelector('#lesson');
        const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled && !e.classList.contains('off');
        const clk = (e) => { if (e.click) e.click(); else e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
        const first = (sel) => [...box.querySelectorAll(sel)].find(vis);
        let e = first('.lsn-go') || first('.nextbtn') || first('.actionbtn'); if (e) { clk(e); return 'next'; }
        const hints = () => [...box.querySelectorAll('.hint')].filter((x) => vis(x) && !x.classList.contains('helpbtn') && x.getAttribute('aria-hidden') !== 'true').sort((a, b) => (b.tagName === 'BUTTON') - (a.tagName === 'BUTTON'));
        let h = hints(); if (h.length) { clk(h[0]); return 'hint'; }
        const hb = first('.helpbtn'); if (hb) { clk(hb); h = hints(); if (h.length) { clk(h[0]); return 'help'; } return 'wait'; }
        return 'wait'; });
      await pump(p, 4); if (did === 'wait') await p.waitForTimeout(250);
    }
    return { r: 'stuck', types };
  }
  try {
    // ================= every new lesson, played to the end =================
    let p = await open(null, JSON.stringify({ firstDone: true, lessons: { 'cardio-2': '2026-11-14' } }));
    await act(p, '#bDir'); await pump(p, 2);
    let card = await p.textContent('#card');
    check('The directory counts 40 lessons and shows every department out of its own count (v25: ground floor out of 4)', /Lessons: 1\/40/.test(card) && (card.match(/\d\/3 lessons/g) || []).length === 8 && (card.match(/\d\/4 lessons/g) || []).length === 4 && /1\/4 lessons/.test(card), (card.match(/Lessons: \d+\/\d+/) || [''])[0]);
    check('The sticker book has 40 stickers, one for every lesson', (card.split('My badges')[0].match(/❓/g) || []).length === 39, String((card.split('My badges')[0].match(/❓/g) || []).length));
    await act(p, '#dirClose');
    const bad = [];
    for (const l of l3) {
      await H(p, 'travel', [l.dept]); await pump(p, 2);
      const st = (await H(p, 'interactAt', [l.dept])).concat(await H(p, 'interactAt', [{ cardio: 'ecg', ortho: 'xray', resp: 'breath', dental: 'teeth' }[l.dept] || 'none']))[0];
      await H(p, 'teleport', [st.x, st.z + (st.z < 0 ? 0.3 : 0.1)]); await pump(p, 3);
      await p.keyboard.press('Space'); await pump(p, 2);
      const ch = await p.textContent('#card').catch(() => '');
      if (!new RegExp('Lesson 3: ' + l.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(ch) || !/\d\/[34] done/.test(ch)) { bad.push(l.id + '(chooser: ' + ch.slice(0, 60) + ')'); await p.keyboard.press('Escape'); continue; }
      await act(p, '#card [data-l="' + l.id + '"]'); await pump(p, 2);
      const first = await H(p, 'lesson');
      const res = await playCase(p);
      const flow = (caseBlock(orig, l.case).match(/\{type:"([a-z]+)"/g) || []).map((m) => m.slice(7, -1));
      const seen = res.types.map((t) => t.split(':')[1]).filter((t) => t !== 'meet' && t !== 'intro');
      const host = await p.textContent('#lesson .lsn-host').catch(() => '');
      if (!first || first.id !== l.id || res.r !== 'done' || !/Lesson (complete|replayed)/.test(host) || flow.some((t) => !seen.includes(t))) bad.push(l.id + '(' + res.r + ' saw ' + seen.join(',') + ' / case ' + flow.join(',') + ')');
      await act(p, '#lesson .lsn-done'); await pump(p, 2);
    }
    check('All 12 new lessons open from their department\'s station as "Lesson 3" and play to the end, through every step of the case', bad.length === 0, bad.join(' | '));
    check('13 lessons now count (Zoe + 12)', (await H(p, 'lessonCount')) === 13, String(await H(p, 'lessonCount')));
    const sv = await p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), KEY);
    check('Each finished lesson is saved under its own id (lessons {id: date}); no other new save fields', l3.every((l) => sv.lessons && sv.lessons[l.id]) && Object.keys(sv).every((f) => ['firstDone', 'lessons', 'lessonAt', 'shirt', 'look', 'name', 'audio', 'readAloud', 'helped', 'welcomed'].includes(f)), Object.keys(sv).join(','));
    check('The original game\'s save is untouched', (await p.evaluate(() => localStorage.getItem('littleDoctors.save.v3'))) === MAIN);
    await H(p, 'travel', ['reception']); await pump(p, 3);
    const rw = await H(p, 'rewards');
    check('The lobby sticker wall and drawing wall are drawn with the new lessons', rw && rw.walls && rw.walls.length >= 2, JSON.stringify(rw && rw.walls));
    await p.context().close();

    // ================= a v19 player who had finished all 24 =================
    p = await open(null, JSON.stringify({ firstDone: true, lessons: OLD24, helped: 4, audio: { music: false, sfx: false, mv: 0.45, sv: 0.7 } }));
    check('A v19 save with all 24 lessons loads: 24 of 40 now, nothing lost', (await H(p, 'lessonCount')) === 24);
    await act(p, '#bDir'); await pump(p, 2); card = await p.textContent('#card');
    check('...the directory shows 24/40, every department 2/3 or 2/4 (no department marked complete yet)', /Lessons: 24\/40/.test(card) && /Departments complete: 0\/12/.test(card) && (card.match(/2\/3 lessons/g) || []).length === 8 && (card.match(/2\/4 lessons/g) || []).length === 4);
    await act(p, '#dirClose'); await pump(p, 70);
    const nx = await H(p, 'next');
    check('The Next chip suggests one of the new lessons on this floor (only Lesson 3s are left)', nx && nx.shown && nx.kind === 'lesson' && ['cardio', 'ortho', 'resp', 'dental'].includes(nx.dept), JSON.stringify(nx));
    const bk = await H(p, 'backupText');
    const bc = await H(p, 'backupCheck', [bk]);
    check('A backup made now carries the 24 lessons, and checks as valid', bc.ok === true && bc.lessons === 24, JSON.stringify(bc).slice(0, 160));
    await p.context().close();

    // ================= on a phone, by touch =================
    p = await open(devices['iPhone 13'], JSON.stringify({ firstDone: true, lessons: { 'cardio-2': '2026-11-14' } }));
    await H(p, 'lessonOpen', ['derm-3']); await pump(p, 3);
    check('On an iPhone-sized screen a new lesson\'s panel fits the screen width', await p.evaluate(() => { const r = document.querySelector('#lesson').getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1; }));
    let taps = 0;
    for (let k = 0; k < 60; k++) {
      const st = await H(p, 'lesson'); if (!st || st.type === 'feedback') break;
      const sel = await p.evaluate(() => { const box = document.querySelector('#lesson'); const vis = (e) => e && !e.hidden && e.getClientRects().length > 0 && !e.disabled;
        const e = [...box.querySelectorAll('.lsn-go, .nextbtn')].find(vis); if (!e) return null; e.setAttribute('data-tapme', '1'); return '[data-tapme="1"]'; });
      if (!sel) break; await p.tap(sel); await p.evaluate(() => { const e = document.querySelector('[data-tapme]'); if (e) e.removeAttribute('data-tapme'); }); await pump(p, 4); taps++;
    }
    check('Its buttons answer real taps (Show screens moved on by touch)', taps > 0, taps + ' taps');
    await p.context().close();

    check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('No CSP violations', csp.length === 0, csp.slice(0, 2).join(' | '));
  } catch (e) { check('test ran to the end', false, e.stack); }
  await browser.close(); srv.close();
  console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v21 lesson checks');
  process.exit(failed ? 1 : 0);
})();
