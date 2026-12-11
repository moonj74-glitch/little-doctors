'use strict';
// LD Dec 11, 2026 (cloud, no browser): runs the game's own read-aloud module (SPEAK, from cartoon-demo.html) in Node with a
// stand-in speech engine, so its logic is checked without a browser: short pieces, one voice at a time, the music turned down
// only while it talks, the watchdog, the saved on/off setting, and (new on Dec 11) the voice stopping when the page is hidden.
//   node tests/speak-node.js
// What it can NOT show: how Safari's real voice sounds or whether it cuts off. That is Jason's iPhone playtest.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'cartoon-demo.html'), 'utf8');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };

const start = src.indexOf('var SPEAK = (function(){');
const end = src.indexOf('\n})();', start);
check('The read-aloud module is found in the game', start > 0 && end > start);
const code = src.slice(start, end + 6);

function world(opts) {
  opts = opts || {};
  const spoken = [], listeners = {}, ducks = [], store = { s: opts.saved || {} };
  let current = null, cancels = 0;
  const synth = {
    speak(u) { spoken.push(u.text); current = u; },
    cancel() { cancels++; current = null; },
  };
  const ctx = {
    window: opts.noSpeech ? {} : { speechSynthesis: synth, SpeechSynthesisUtterance: function (t) { this.text = t; } },
    document: { hidden: false, addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); } },
    AUDIO: { duck(b) { ducks.push(b); } },
    loadDemoSave: () => JSON.parse(JSON.stringify(store.s)),
    saveDemoSave: (s) => { store.s = JSON.parse(JSON.stringify(s)); return true; },
  };
  vm.createContext(ctx);
  vm.runInContext(code + '\nthis.SPEAK = SPEAK;', ctx);
  return {
    S: ctx.SPEAK, spoken, ducks, store, listeners,
    finish() { const u = current; current = null; if (u && u.onend) u.onend(); },
    hide() { ctx.document.hidden = true; (listeners.visibilitychange || []).forEach((f) => f()); },
    show() { ctx.document.hidden = false; (listeners.visibilitychange || []).forEach((f) => f()); },
    get cancels() { return cancels; }, get current() { return current; },
  };
}

// ---- pieces ----
let w = world();
const long = 'Zoe has a fast heartbeat after running. ' + 'Her heart pumps blood all around her body, carrying oxygen to every muscle so she can keep going without stopping '.repeat(3) + 'Then she rests.';
const parts = w.S.chunks(long);
check('Long words are read in pieces of at most 180 characters', parts.length > 2 && parts.every((p) => p.length <= 180), parts.map((p) => p.length).join(','));
check('No words are lost or doubled when cut into pieces', parts.join(' ').replace(/\s+/g, ' ') === long.replace(/\s+/g, ' ').trim());
{ const e = world(); e.S.say('Well done! 🎉⭐ You did it.', true);
  check('Emoji are not read out', e.spoken[0] === 'Well done! You did it.', JSON.stringify(e.spoken[0])); }

// ---- off unless asked; a speaker button forces one reading ----
check('Read-aloud is off at first: a card is not read', w.S.say('Hello there.') === false && w.spoken.length === 0);
check('A speaker button reads one line even with read-aloud off', w.S.say('Hello there.', true) === true && w.spoken[0] === 'Hello there.');
w.finish();
check('The music goes down while it talks and back up after', JSON.stringify(w.ducks) === '[true,false]', JSON.stringify(w.ducks));

// ---- on: each piece follows the last; a new card cuts the old one off ----
w = world(); w.S.set(true);
check('Turning read-aloud on is saved', w.store.s.readAloud === true && w.S.isOn());
w.S.say(long);
check('Only the first piece is queued at once (the next waits for it to end)', w.spoken.length === 1);
w.finish(); w.finish();
check('The next pieces follow one by one', w.spoken.length === 3);
const before = w.cancels;
w.S.say('A new card.');
check('A new card stops the old reading first', w.cancels === before + 1 && w.spoken[w.spoken.length - 1] === 'A new card.');
w.finish();
check('The old reading does not come back after the new card ends', w.spoken[w.spoken.length - 1] === 'A new card.' && !w.current);

// ---- the watchdog: a voice that never says it finished can't keep the music down ----
w = world(); w.S.set(true); w.S.say('Stuck voice.');
w.S.tick(10);
check('After 10 s of silence from the engine the music is still down', w.S.state().busy === true);
w.S.tick(5);
check('After 15 s the music comes back up anyway', w.S.state().busy === false && w.ducks[w.ducks.length - 1] === false);

// ---- Dec 11: hiding the page stops the voice ----
w = world(); w.S.set(true);
check('The module listens for the page being hidden', (w.listeners.visibilitychange || []).length === 1);
w.S.say(long);
const c0 = w.cancels; w.hide();
check('Hiding the page (lock button, another app) stops the voice', w.cancels === c0 + 1 && w.S.state().busy === false);
w.finish();
check('The rest of that reading is not spoken after the page was hidden', w.spoken.length === 1, w.spoken.length + ' pieces');
w.show();
check('Coming back does not restart it, and read-aloud is still on', w.spoken.length === 1 && w.S.isOn() && w.store.s.readAloud === true);
check('The next card is read as usual after coming back', w.S.say('Welcome back.') === true && w.spoken[w.spoken.length - 1] === 'Welcome back.');
const quiet = world(); const qc = quiet.cancels; quiet.hide();
check('Hiding the page while nothing is read changes nothing but a harmless stop', quiet.spoken.length === 0 && quiet.cancels === qc + 1 && quiet.ducks.length === 0);

// ---- a phone without speech: nothing breaks ----
const none = world({ noSpeech: true });
check('Without a speech engine: no listener, no reading, and turning it on stays off', (none.listeners.visibilitychange || []).length === 0 && none.S.say('Hi', true) === false && (none.S.set(true), none.S.isOn() === false));
const back = world({ saved: { readAloud: true } }); back.S.load();
check('A saved "read to me" setting comes back on the next visit', back.S.isOn() === true);

console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' read-aloud checks (the game\'s own SPEAK module in Node, no browser)');
process.exit(failed ? 1 : 0);
