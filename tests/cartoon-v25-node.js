'use strict';
// Node-only checks for v25 (Claude Code, Dec 5 2026): the original game's last four cases (Dev, Milo, Ruby, Amara) become
// Lesson 4 in Cardiology, Orthopedics, Respiratory and Dentistry (40 lessons), and the doctor's titles (the original game's
// "You as a nurse / doctor" tracks) are counted from finished lessons. No browser: this runs the game's own LESSON module in
// Node with stand-ins for the page, so it checks data and logic, not drawing, touch or speech. The browser checks are in
// tests/cartoon-v25-lessons.js.
//   node tests/cartoon-v25-node.js
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..');
const { caseBlock } = require(path.join(root, 'tools', 'case-block.js'));
const src = fs.readFileSync(path.join(root, 'cartoon-demo.html'), 'utf8'), orig = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const FOURTH = { cardio: 'dev-exercise', ortho: 'milo-arm', resp: 'ruby-breath', dental: 'amara-brush' };

// ---------- the curriculum: still the original game's own, now all 36 cases ----------
const inGame = [...src.matchAll(/^    id:"([a-z]+-[a-z]+)", specialty:"([a-z]+)"/gm)].map((m) => m[1]);
const origIds = [...orig.matchAll(/^    id:"([a-z]+-[a-z]+)", specialty:"([a-z]+)"/gm)].map((m) => m[1]);
const differ = inGame.filter((id) => caseBlock(src, id) !== caseBlock(orig, id));
check('All 36 of the original game\'s cases are in the 3D hospital, each a byte-for-byte copy', inGame.length === 36 && origIds.every((id) => inGame.includes(id)) && differ.length === 0, inGame.length + ' ' + differ.join(' '));
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(src)[1]);
check('40 lessons: four in each ground-floor department, three in each of the other eight', LESSONS.length === 40 &&
  Object.keys(FOURTH).every((k) => LESSONS.filter((l) => l.dept === k).length === 4) && LESSONS.filter((l) => !FOURTH[l.dept]).length === 24);
const l4 = LESSONS.filter((l) => l.n === 4);
const goal = (id) => /goal:"([^"]*)"/.exec(caseBlock(orig, id))[1];
check('Each Lesson 4 plays its department\'s remaining case whole, right after Lesson 3', l4.length === 4 && l4.every((l) => FOURTH[l.dept] === l.case && !l.steps && !l.custom &&
  LESSONS.indexOf(l) === LESSONS.findIndex((x) => x.dept === l.dept && x.n === 3) + 1));
check('Each new lesson\'s description is the case\'s own goal, word for word', l4.every((l) => l.blurb === goal(l.case)));
check('Every lesson uses a case that exists, and every case is used by exactly one lesson', LESSONS.filter((l) => l.case).every((l) => inGame.includes(l.case)) &&
  inGame.every((id) => LESSONS.filter((l) => l.case === id).length === 1));
check('The earlier 36 lessons are unchanged and in the same order', JSON.stringify(LESSONS.filter((l) => l.n !== 4).map((l) => l.id)) ===
  JSON.stringify(['cardio-1', 'cardio-2', 'cardio-3', 'ortho-1', 'ortho-2', 'ortho-3', 'resp-1', 'resp-2', 'resp-3', 'dental-1', 'dental-2', 'dental-3', 'ent-1', 'ent-2', 'ent-3', 'optic-1', 'optic-2', 'optic-3', 'derm-1', 'derm-2', 'derm-3', 'neuro-1', 'neuro-2', 'neuro-3', 'gastro-1', 'gastro-2', 'gastro-3', 'kidney-1', 'kidney-2', 'kidney-3', 'immune-1', 'immune-2', 'immune-3', 'endo-1', 'endo-2', 'endo-3']));

// ---------- every step of every lesson can be drawn: its kind has a renderer, and every picture/model it names exists ----------
const cases = {}; inGame.forEach((id) => { cases[id] = vm.runInNewContext('(' + caseBlock(src, id) + ')'); });
const has = (tbl, k) => new RegExp('^' + tbl + '\\.' + k + ' = function', 'm').test(src);
const missing = [];
LESSONS.filter((l) => l.case).forEach((l) => { const c = cases[l.case], fl = l.steps ? l.steps.map((i) => c.flow[i]) : c.flow;
  fl.forEach((st, i) => { const at = l.id + '#' + (i + 1);
    if (!new RegExp('STEP_RENDERERS\\.' + st.type + ' = function').test(src)) missing.push(at + ' kind ' + st.type);
    [st.draw, st.art, st.drawing !== 'patient' ? st.drawing : null, st.result && st.result.draw, st.images && st.images.left.draw, st.images && st.images.right.draw].filter(Boolean)
      .forEach((k) => { if (!has('DRAW', k)) missing.push(at + ' DRAW.' + k); });
    if (st.model && !has('MODELS', st.model)) missing.push(at + ' MODELS.' + st.model); }); });
check('Every step of all 40 lessons has its renderer, and every picture and model it names exists', missing.length === 0, missing.join(' | '));

// ---------- in the room: every spot on the new patients has a place on the body ----------
const af = /function anchorFor\(label\)\{([\s\S]*?)\n  \}\n/.exec(src)[1];
const RX = [...af.matchAll(/if\((\/.*?\/)\.test\(t\)\)/g)].map((m) => vm.runInNewContext(m[1]));
const firstRx = (label) => RX.findIndex((r) => r.test(String(label).toLowerCase()));
const spotSteps = []; l4.forEach((l) => cases[l.case].flow.forEach((st) => { if (st.type === 'examine') spotSteps.push(...st.hotspots.map((h) => l.id + ':' + h.label)); }));
const noPlace = spotSteps.filter((x) => firstRx(x.split(':')[1]) < 0);
check('Every examine spot in the new lessons has a place on the patient (fingertip, forearm, chest, knee, ear, tummy)', spotSteps.length === 9 && noPlace.length === 0, noPlace.join(' '));
check('"fingertip" and "forearm" get their own new places, not the hand\'s or the arm\'s',
  /finger/.test(RX[firstRx('fingertip')].source) && /forearm/.test(RX[firstRx('forearm')].source));
const oldLabels = []; LESSONS.filter((l) => l.case && l.n !== 4).forEach((l) => cases[l.case].flow.forEach((st) => (st.hotspots || []).concat(st.drawing === 'patient' ? st.zones : []).forEach((h) => oldLabels.push(h.label))));
check('No spot in the earlier lessons moves (none of their labels says "finger" or "forearm")', oldLabels.length > 0 && oldLabels.every((x) => !/finger|forearm/.test(x.toLowerCase())));
check('Radiographer Jun (the original game\'s name, MENTORS) stands by the bed for Milo\'s X-ray', /Radiographer: \{name: "Radiographer Jun"/.test(src) && /Radiographer:"Radiographer Jun"/.test(orig) &&
  cases['milo-arm'].flow.some((st) => st.role === 'Radiographer'));
check('Amara\'s brushing (a picture of teeth, not the patient) stays in the sheet', cases['amara-brush'].flow[0].type === 'coverage' && cases['amara-brush'].flow[0].drawing === 'teeth' &&
  /if\(step\.drawing !== "patient" \|\| !STAGE\.canSpot\(step\.zones\)\)\{ STEP_RENDERERS\.coverage/.test(src));

// ---------- the LESSON module itself, run in Node with stand-ins for the page ----------
const a = src.indexOf('var LESSON = (function(){'), b = src.indexOf('// ==================== v17: hospital directory', a);
let code = src.slice(a, b);
const ret = '  return {open: open, close: close,';
code = code.replace(ret, '  this.__rf = function(id){ L = {def: BY[id], c: CASE[BY[id].case], flow: flowOf(BY[id]), task: null, i: 99, stage: false}; renderFeedback(); return host.innerHTML; }; this.__build = build;\n' + ret);
let SAVE = {};
const base = { loadDemoSave: () => JSON.parse(JSON.stringify(SAVE)), saveDemoSave: (s) => { SAVE = JSON.parse(JSON.stringify(s)); return true; },
  // LD NESv45 merge: markDone reads the raw save to check it can be read, and needs saveDemoSave to say it worked
  localStorage: { getItem: () => JSON.stringify(SAVE), setItem: () => {} }, console, Object, Array, JSON, Math, String, Date, Number, RegExp, Error };
const mk = () => { const own = {}; const p = new Proxy(function(){}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k in own ? own[k] : (own[k] = mk()), set: (t, k, v) => { own[k] = v; return true; }, apply: () => mk(), construct: () => mk() }); return p; };
const ctx = vm.createContext(new Proxy(base, { has: () => true, get: (t, k) => k in t ? t[k] : (k === 'undefined' ? undefined : (t[k] = mk())), set: (t, k, v) => { t[k] = v; return true; } }));
let LM = null, rf = null;
try { vm.runInContext(code + '\n;this.__L = LESSON;', ctx); LM = base.__L; rf = base.__rf; base.__build(); }
catch (e) { check('The LESSON module runs', false, e.stack.split('\n').slice(0, 3).join(' ')); }
if (LM) {
  const ids = LESSONS.map((l) => l.id), doneAll = Object.fromEntries(ids.map((id) => [id, '2026-12-05']));
  SAVE = {};
  let t = LM.titles();
  check('A new player starts as a Student Nurse and a Medical Student, 4 steps from the next title (the original\'s first rung)',
    t[0].role === 'Nurse' && t[0].title === 'Student Nurse' && t[0].more === 4 && t[0].next === 'Nurse' && t[1].role === 'Doctor' && t[1].title === 'Medical Student' && t[1].more === 4, JSON.stringify(t));
  SAVE = { lessons: { 'cardio-1': 'earlier', 'ortho-1': '2026-12-01' }, ecg: true };
  t = LM.titles();
  check('The four cartoon activities have no nurse or doctor steps, so they add none', t[0].steps === 0 && t[1].steps === 0);
  SAVE = { lessons: { 'cardio-2': '2026-12-01' } };
  t = LM.titles();
  check('Zoe\'s lesson counts its own steps by role (2 nurse, 3 doctor, as its five steps say)', t[0].steps === 2 && t[1].steps === 3, JSON.stringify(t.map((x) => x.steps)));
  SAVE = { lessons: doneAll };
  t = LM.titles();
  check('With every lesson done: Lead Nurse and Lead Doctor, "Top title reached"', t[0].title === 'Lead Nurse' && t[1].title === 'Lead Doctor' && !t[0].next && !t[1].next && t[0].steps >= 40 && t[1].steps >= 40, t.map((x) => x.steps).join('/'));
  check('...and the team roles the player helped (radiographer, physio, lab scientist and the rest)', LM.teamDone().length === 9 && LM.teamDone().some((x) => /Radiographer$/.test(x)));
  check('The titles and thresholds are the original game\'s, word for word', /titles:\["Student Nurse","Nurse","Senior Nurse","Nurse Specialist","Lead Nurse"\]/.test(orig) &&
    /titles:\["Medical Student","Junior Doctor","Doctor","Specialist Doctor","Lead Doctor"\]/.test(orig) && /var ROLE_THRESHOLDS = \[0, 4, 12, 24, 40\];/.test(orig) && /var ROLE_THRESHOLDS = \[0, 4, 12, 24, 40\];/.test(src));
  // the lesson ending (renderFeedback) for the first time and for a replay
  SAVE = { lessons: { 'cardio-2': '2026-12-01' } };
  let h = rf('cardio-4');
  const dev = cases['dev-exercise'].flow, dn = dev.filter((s) => s.role === 'Nurse').length, dd = dev.filter((s) => s.role === 'Doctor').length;
  check('Finishing Dev\'s lesson says the new steps earned, in the original\'s words', h.includes('New nurse steps earned: ' + dn) && h.includes('New doctor steps earned: ' + dd) && orig.includes('" New " + role.toLowerCase() + " steps earned: "'), (h.match(/New [a-z]+ steps earned: [^<]*/g) || []).join(' | '));
  check('...and a new title when one is reached (2+2 then 4 doctor steps: Junior Doctor)', /new title: Junior Doctor!/.test(h) && !/new title: Nurse!/.test(h) === (2 + dn < 4), (h.match(/new title: [^<]*/g) || []).join(' | '));
  check('...with the stickers counting out of 40 and Cardiology out of 4', /Cardiology: 2\/4 lessons · Hospital: 2\/40/.test(h), (/Sticker earned[^<]*<\/b>[^<]*/.exec(h) || [''])[0]);
  check('The lesson is saved as done once, and nothing new is saved', SAVE.lessons['cardio-4'] && Object.keys(SAVE).join() === 'lessons');
  h = rf('cardio-4');
  check('A replay earns no new steps and no title', /Lesson replayed!/.test(h) && !/steps earned/.test(h));
  SAVE = { lessons: Object.fromEntries(ids.filter((id) => id !== 'dental-4').map((id) => [id, '2026-12-01'])) };
  h = rf('dental-4');
  check('Amara\'s lesson, the 40th, finishes the hospital: certificate button, Dentistry\'s badge, Hospital: 40/40', /lsn-cert/.test(h) && /New badge: Smile Specialist!/.test(h) && /Hospital: 40\/40/.test(h));
  SAVE = { lessons: Object.fromEntries(ids.filter((id) => !['cardio-4', 'ortho-4', 'resp-4', 'dental-4'].includes(id)).map((id) => [id, '2026-12-01'])) };
  check('A save from v24 with all 36 lessons now has 36 of 40, and the four ground-floor badges wait for Lesson 4', LM.countDone() === 36 && LM.badges().length === 8 && ['cardio', 'ortho', 'resp', 'dental'].every((k) => LM.deptDone(k) === 3 && LM.deptCount(k) === 4));
}
const hookLine = (name) => src.split('\n').some((l) => { const i = l.indexOf(name + ':function'); return i >= 0 && !l.slice(0, i).includes('//') && /__NES_DEMO__|^\s+[a-zA-Z]+:function/.test(l); });
check('The test hooks the browser checks use are all live code (not swallowed by a comment)', ['lesson', 'lessonOpen', 'lessonCount', 'badges', 'titles', 'teamDone', 'wall', 'finale'].every(hookLine), ['lesson', 'lessonOpen', 'lessonCount', 'badges', 'titles', 'teamDone', 'wall', 'finale'].filter((n) => !hookLine(n)).join(' '));
check('The game files still parse', (() => { try { [...src.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m) => new vm.Script(m[1])); return true; } catch (e) { return false; } })());
check('The original game (index.html) is untouched (MD5 34077cf6...)', require('node:crypto').createHash('md5').update(fs.readFileSync(path.join(root, 'index.html'))).digest('hex') === '34077cf60a8c1626d8a2fc87e0fc8444');
console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' v25 Node checks (no browser)');
process.exit(failed ? 1 : 0);
