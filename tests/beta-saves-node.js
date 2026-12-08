'use strict';
// LD BETA v1 (Claude Code, cloud, 2026-12-08): the 3D hospital's save and backup, run as the game's own functions in Node with a
// stand-in localStorage and synthetic players only (no real saves). Checks: a fresh profile, a returning player mid-way, a player
// with all 40 lessons, saves shaped like every earlier version (v15-v25), backup -> restore into a fresh profile, rejected files
// changing nothing, a full or failing storage keeping the old progress, and a damaged save being kept (never silently lost).
// No browser: drawing, taps and the real restore button are the browser suites' job.   node tests/beta-saves-node.js
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'cartoon-demo.html'), 'utf8');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const canon = (v) => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x);
function fnText(name) {
  if (name === 'cleanName') return src.split('\n').find((l) => l.startsWith('function cleanName('));   // one line; its regex holds braces                                   // the exact source of `function name(...){...}`, braces matched outside strings/regex-free code
  const at = src.indexOf('function ' + name + '('); if (at < 0) throw new Error('missing ' + name);
  let i = src.indexOf('{', at), depth = 0, q = null;
  for (; i < src.length; i++) { const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c; else if (c === '{') depth++; else if (c === '}' && --depth === 0) return src.slice(at, i + 1); }
}
const LESSONS = JSON.parse(/var LESSONS = (\[.*?\]);/.exec(src)[1]);
const ids = LESSONS.map((l) => l.id);
function world() {
  const store = new Map(); const st = { full: false, failRead: false };
  const localStorage = { getItem(k) { if (st.failRead) throw new Error('read'); return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { if (st.full) throw new Error('QuotaExceededError'); store.set(k, String(v)); }, removeItem(k) { store.delete(k); } };
  const ctx = vm.createContext({ localStorage, JSON, Object, Array, String, RegExp, Math, Date, console,
    LESSON: { has: (id) => ids.includes(id) } });
  vm.runInContext('var SAVE_KEY = "littleDoctors.cartoonDemo.v1"; var BACKUP_APP = "little-doctors-3d-hospital", BACKUP_VERSION = 1;\n' +
    ['readableSave', 'loadDemoSave', 'saveDemoSave', 'cleanName', 'backupText', 'backupCheck', 'backupApply'].map(fnText).join('\n'), ctx);
  return { ctx, store, st, K: 'littleDoctors.cartoonDemo.v1' };
}
const today = '2026-12-08';
const all40 = () => Object.fromEntries(ids.map((id) => [id, today]));
const PROFILES = {
  fresh: {},
  v15: { shirt: '#2f80ed', ecg: true, helped: 3 },
  v16: { shirt: '#14b8a6', ecg: true, xray: true, learned: { breath: true, teeth: false }, audio: { music: true, sfx: false } },
  v18: { shirt: '#ef5350', look: { skin: '#c98e5f', hair: '#1d1410', style: 'puffs' }, name: 'Test Kid', firstDone: true, readAloud: false,
    audio: { music: false, sfx: true, mv: 0.4, sv: 0.8 }, lessons: { 'cardio-2': '2026-11-14' }, lessonAt: { 'ortho-2': 2 }, helped: 9 },
  v22: { shirt: '#8e6fe0', welcomed: true, lessons: { 'cardio-2': today, 'ent-1': today, 'immune-3': today }, helped: 21 },
  v23midway: { shirt: '#2fbf4a', roomLessons: false, welcomed: true, firstDone: true, name: 'Sam', lessons: { 'cardio-2': today, 'cardio-3': today, 'derm-2': today }, lessonAt: { 'neuro-3': 4 }, helped: 40 },
  v25complete: { shirt: '#f48fb1', look: { skin: '#5a3622', hair: '#c8913c', style: 'long' }, name: 'Alex', welcomed: true, firstDone: true, ecg: true, xray: true,
    learned: { breath: true, teeth: true }, lessons: all40(), helped: 250, audio: { music: true, sfx: true, mv: 0.7, sv: 0.6 }, readAloud: true, roomLessons: true }
};

// 1. every synthetic profile round-trips: save -> read -> backup -> check -> restore into a fresh profile
for (const [name, prof] of Object.entries(PROFILES)) {
  const a = world(); a.ctx.saveDemoSave(prof);
  check(name + ': saves and reads back unchanged', JSON.stringify(a.ctx.loadDemoSave()) === JSON.stringify(prof));
  const r = a.ctx.backupCheck(a.ctx.backupText());
  check(name + ': its backup file is accepted', r.ok === true, r.error);
  const b = world(); const ok = b.ctx.backupApply(r.save);
  check(name + ': restores into a fresh profile with every field kept', ok && canon(b.ctx.loadDemoSave()) === canon(prof), JSON.stringify(b.ctx.loadDemoSave()));
}
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v25complete); const r = a.ctx.backupCheck(a.ctx.backupText());
  check('A complete player\'s backup counts all 40 lessons', r.lessons === 40, String(r.lessons)); }
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v16); const r = a.ctx.backupCheck(a.ctx.backupText());
  check('An early (v16) player\'s finished activities count as lessons', r.lessons === 3, String(r.lessons)); }

// 2. restoring over a returning player keeps their old save once (".previous")
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v23midway); const before = a.store.get(a.K);
  const r = a.ctx.backupCheck(JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: PROFILES.v25complete }));
  check('Restore over a returning player keeps their old save in .previous', a.ctx.backupApply(r.save) && a.store.get(a.K + '.previous') === before); }

// 3. rejected files change nothing
const bad = {
  'not JSON': 'hello', 'another app': JSON.stringify({ app: 'little-doctors', version: 1, save: {} }), 'newer version': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 2, save: {} }),
  'unknown lesson': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { lessons: { 'cardio-9': today } } }),
  'script in a colour': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { shirt: '<img src=x onerror=alert(1)>' } }),
  'huge helped count': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { helped: 1e9 } }),
  'array save': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: [] }),
  'lesson step out of range': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { lessonAt: { 'cardio-2': 99 } } }),
  'volume out of range': JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { audio: { mv: 3 } } })
};
for (const [why, text] of Object.entries(bad)) {
  const a = world(); a.ctx.saveDemoSave(PROFILES.v23midway); const before = a.store.get(a.K);
  const r = a.ctx.backupCheck(text);
  check('Rejected (' + why + ') and the player\'s progress is unchanged', r.ok === false && a.store.get(a.K) === before && !a.store.has(a.K + '.previous'));
}
{ const r = world().ctx.backupCheck(JSON.stringify({ app: 'little-doctors-3d-hospital', version: 1, save: { name: '<b>Ann</b>' } }));
  check('A name with tags is cleaned, not trusted', r.ok && !/[<>]/.test(r.save.name || ''), JSON.stringify(r.save)); }

// 4. full or failing storage: nothing claimed, old progress kept
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v22); const before = a.store.get(a.K); a.st.full = true;
  check('Storage full: a save says it failed and the old progress stays', a.ctx.saveDemoSave(PROFILES.v25complete) === false && a.store.get(a.K) === before);
  check('Storage full: a restore says it failed and the old progress stays', a.ctx.backupApply(PROFILES.v25complete) === false && a.store.get(a.K) === before); }
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v22); a.st.failRead = true;
  check('Storage can\'t be read: the game still starts (empty progress, no crash)', JSON.stringify(a.ctx.loadDemoSave()) === '{}'); }

// 5. a damaged save never stops the game and is never silently lost (the beta fix)
for (const [why, raw] of [['cut-off JSON', '{"lessons":{"cardio-2":"2026-'], ['the word null', 'null'], ['a list', '[1,2]'], ['a number', '7']]) {
  const a = world(); a.store.set(a.K, raw);
  let s; try { s = a.ctx.loadDemoSave(); } catch (e) { s = 'threw ' + e.message; }
  check('Damaged save (' + why + '): reading it gives empty progress, not a crash', JSON.stringify(s) === '{}', String(s));
  a.ctx.saveDemoSave({ helped: 1 });
  check('Damaged save (' + why + '): it is kept in .unreadable before anything is written over it', a.store.get(a.K + '.unreadable') === raw);
}
{ const a = world(); a.store.set(a.K, 'broken-1'); a.ctx.saveDemoSave({ helped: 1 }); a.store.set(a.K, 'broken-2'); a.ctx.saveDemoSave({ helped: 2 });
  check('Only the first damaged save is kept (a later one never replaces it)', a.store.get(a.K + '.unreadable') === 'broken-1'); }
{ const a = world(); a.ctx.saveDemoSave(PROFILES.v22); a.ctx.saveDemoSave(PROFILES.v23midway);
  check('A healthy save never makes an .unreadable copy', !a.store.has(a.K + '.unreadable')); }

// 6. the original game's save is never touched by any of this
{ const a = world(); a.store.set('littleDoctors.save.v3', '{"schema":5}'); a.ctx.saveDemoSave(PROFILES.v25complete);
  a.ctx.backupApply(a.ctx.backupCheck(a.ctx.backupText()).save);
  check('The original game\'s save (littleDoctors.save.v3) is untouched', a.store.get('littleDoctors.save.v3') === '{"schema":5}'); }

console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' beta save checks (synthetic profiles, Node, no browser)');
process.exit(failed ? 1 : 0);
