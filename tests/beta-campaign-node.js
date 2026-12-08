'use strict';
// LD BETA v1: the whole hospital campaign, lesson by lesson, run through the game's own LESSON module in Node (stand-ins for the
// page, synthetic saves only). Plays the 40 lessons in order, in reverse and department by department, and checks the count,
// the department badges, the titles and the finale at every step. No browser: tapping through each lesson is
// tests/cartoon-v25-lessons.js and the other browser suites.   node tests/beta-campaign-node.js
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'cartoon-demo.html'), 'utf8');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const a = src.indexOf('var LESSON = (function(){'), b = src.indexOf('// ==================== v17: hospital directory', a);
let SAVE = {};
const base = { loadDemoSave: () => JSON.parse(JSON.stringify(SAVE)), saveDemoSave: (s) => { SAVE = JSON.parse(JSON.stringify(s)); return true; },
  localStorage: { getItem: () => JSON.stringify(SAVE), setItem: () => {} }, console, Object, Array, JSON, Math, String, Date, Number, RegExp, Error };
const mk = () => { const own = {}; return new Proxy(function(){}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k in own ? own[k] : (own[k] = mk()), set: (t, k, v) => { own[k] = v; return true; }, apply: () => mk(), construct: () => mk() }); };
const ctx = vm.createContext(new Proxy(base, { has: () => true, get: (t, k) => k in t ? t[k] : (k === 'undefined' ? undefined : (t[k] = mk())), set: (t, k, v) => { t[k] = v; return true; } }));
vm.runInContext(src.slice(a, b) + '\n;this.__L = LESSON;', ctx);
const LM = base.__L, list = LM.list(), ids = list.map((l) => l.id), depts = Object.keys(LM.depts());
check('40 lessons in 12 departments', ids.length === 40 && depts.length === 12);
function play(order, label) {
  SAVE = {}; let ok = true, why = '';
  order.forEach((id, n) => {
    SAVE.lessons = Object.assign({}, SAVE.lessons, { [id]: '2026-12-08' });
    const done = new Set(order.slice(0, n + 1));
    const wantBadges = depts.filter((d) => list.filter((l) => l.dept === d).every((l) => done.has(l.id))).length;
    const got = { count: LM.countDone(), badges: LM.badges().length, team: list.every((l) => LM.doneMap()[l.id]) };   // the certificate is offered when no lesson is left (renderFeedback: nxt === null)
    const want = { count: n + 1, badges: wantBadges, team: n === order.length - 1 };
    if (JSON.stringify(got) !== JSON.stringify(want) && ok) { ok = false; why = 'after ' + id + ': got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want); }
  });
  check(label + ': count, badges and finale are right after every one of the 40 lessons', ok, why);
  check(label + ': all 9 team roles were worked with by the end', LM.teamDone().length === 9, LM.teamDone().join(', '));
  const t = LM.titles(); check(label + ': ends as Lead Nurse and Lead Doctor', JSON.stringify(t).includes('Lead Nurse') && JSON.stringify(t).includes('Lead Doctor'), JSON.stringify(t).slice(0, 160));
}
play(ids, 'In order');
play(ids.slice().reverse(), 'In reverse');
play(depts.flatMap((d) => ids.filter((id) => id.startsWith(d + '-')).reverse()), 'Department by department, last lesson first');
// a returning v24 player (36 lessons) finishes the four new Lesson 4s and reaches the finale
SAVE = { lessons: Object.fromEntries(ids.filter((id) => !/-4$/.test(id)).map((id) => [id, '2026-11-25'])) };
check('A returning v24 player starts at 36 of 40, no finale yet', LM.countDone() === 36 && !list.every((l) => LM.doneMap()[l.id]));
['cardio-4', 'ortho-4', 'resp-4', 'dental-4'].forEach((id) => { SAVE.lessons[id] = '2026-12-08'; });
check('...and after the four Lesson 4s: 40 of 40, 12 badges, the finale', LM.countDone() === 40 && LM.badges().length === 12 && list.every((l) => LM.doneMap()[l.id]));
// an early (v16) player whose activities were saved the old way
SAVE = { ecg: true, xray: true, learned: { breath: true, teeth: true } };
check('An early player\'s four finished activities count as the four Lesson 1s', LM.countDone() === 4 && ['cardio-1', 'ortho-1', 'resp-1', 'dental-1'].every((id) => LM.doneMap()[id]));
console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' campaign checks (Node, synthetic saves, no browser)');
process.exit(failed ? 1 : 0);
