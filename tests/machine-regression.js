'use strict';
// Regression for LD REPAIRv1 finding 1: a machine-started visit must never
// bypass required patient-care steps and earn a completion reward.
// machineVisitTarget() must return step 0 for a fresh visit, and only resume
// at a saved step when state.activeVisit legitimately holds one for that case.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('STORAGE_KEY'));
new vm.Script(source);
let checks = 0;
const data = new Map();
const localStorage = { getItem(k) { return data.get(k) ?? null; }, setItem(k, v) { data.set(k, String(v)); }, removeItem(k) { data.delete(k); } };
const context = vm.createContext({ localStorage, console, window: {}, document: { documentElement: { getAttribute() { return 'en'; } }, addEventListener() {} } });
const prefix = source.slice(0, source.indexOf('\nel = {};'));
const part = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)));
vm.runInContext(prefix + part('function caseById(', 'function normalizeAnswers(') + part('function machineVisitTarget(', 'function stepPrompt(')
  + '\nglobalThis.api={CASES,SPECIALTIES,STORAGE_KEY,normalizeState,caseById,isDone,roomCases,machineVisitTarget,setState:function(s){state=s;}};})();', context);
const api = context.api;
const ok = (f) => { f(); checks++; };

ok(() => assert.equal(api.CASES.length, 36));
const rooms = Object.keys(api.SPECIALTIES);
ok(() => assert.equal(rooms.length, 12));
rooms.forEach(k => ok(() => assert.equal(api.roomCases(k).length, 3, 'room ' + k + ' has 3 patients')));

// Fresh state: every machine targets a case of its own room and starts at step 0.
api.setState(api.normalizeState(null));
rooms.forEach(k => ok(() => {
  const t = api.machineVisitTarget(k);
  assert.ok(t.caseData, 'room ' + k + ' has a target case');
  assert.equal(t.caseData.specialty, k, 'machine targets its own room');
  assert.equal(t.step, 0, 'fresh visit must start at step 0, got ' + t.step);
}));

// Legitimately saved progress resumes at the saved step (existing behaviour kept).
const c0 = api.roomCases(rooms[0])[0];
const s1 = api.normalizeState(null);
s1.activeVisit = { caseId: c0.id, step: 2 };
api.setState(s1);
ok(() => {
  const t = api.machineVisitTarget(rooms[0]);
  assert.equal(t.caseData.id, c0.id);
  assert.equal(t.step, 2, 'saved progress resumes at the saved step');
});

// A saved step for another room's case must not leak into this room.
ok(() => assert.equal(api.machineVisitTarget(rooms[1]).step, 0, 'no cross-room resume'));

// Completion is all-or-nothing: not done until the case is marked complete.
ok(() => {
  const s2 = api.normalizeState(null);
  s2.stepsDone[c0.id] = c0.flow.map((_, i) => i).slice(0, -1);
  api.setState(s2);
  assert.equal(api.isDone(c0.id), false, 'partially credited visit is not done');
  s2.completedCaseIds.push(c0.id);
  assert.equal(api.isDone(c0.id), true);
});

console.log(checks + ' machine regression checks passed (36 cases, 12 rooms, no step bypass).');
