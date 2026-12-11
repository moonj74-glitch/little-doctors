'use strict';
// LD Dec 11, 2026 (cloud, no browser): touch-size, accessible-name and build-fingerprint checks for the 3D hospital.
//   node tests/touch-a11y-node.js
// It reads cartoon-demo.html as text (no page is run). It guards the Dec 11 touch fixes (44 px read-aloud buttons and drag
// hands, swatch tap edges that never overlap) and checks that every button has a name a screen reader can say, and that the
// iPhone launcher, the playtest guide and beta/BUILD-INFO.json all name the same SHA-256 as the game file.
// What it can NOT show: how anything looks or feels on a screen. The browser suites and Jason's iPhone playtest do that.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const file = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
const lines = file.toString('utf8').split('\n');
// the first inline script is three.js r158 on one very long line: leave it out of every text search below
const threeLine = lines.findIndex((l) => l.length > 100000);
const text = lines.filter((_, i) => i !== threeLine).join('\n');
const css = (text.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1];

// ---- 1. touch targets: the read-aloud buttons, the drag hands and the lesson's round buttons are at least 44 px ----
function rule(selector) {   // every declaration of the rules whose selector is exactly `selector`, in page order (later ones win in px())
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const all = [...css.matchAll(new RegExp('(?:^|[}\\s])' + esc + '\\s*\\{([^}]*)\\}', 'g'))].map((m) => m[1]);
  return all.length ? all.join(';') : null;
}
function px(decls, prop) { const all = decls ? [...decls.matchAll(new RegExp('(?:^|[;\\s{])' + prop + '\\s*:\\s*(\\d+(?:\\.\\d+)?)px', 'g'))] : []; return all.length ? +all[all.length - 1][1] : null; }
const sizeRules = [
  ['#talk .talksay', 'min-width', 'min-height', "the conversation's read-aloud button"],
  ['#lesson .say', 'min-width', 'min-height', "a lesson line's read-aloud button"],
  ['#lesson .iconbtn', 'width', 'height', "the lesson's round icon buttons"],
  ['#lesson .topctl .iconbtn', 'width', 'height', "the lesson's top buttons"],
];
for (const [sel, w, h, what] of sizeRules) {
  const d = rule(sel), W = px(d, w), H = px(d, h);
  check('Touch size: ' + what + ' (' + sel + ') is at least 44 x 44 px', W >= 44 && H >= 44, W + ' x ' + H);
}
const hand = rule('#lesson .hand');
check("Touch size: a drag hand in a lesson (#lesson .hand) is at least 44 px wide", px(hand, 'min-width') >= 44 && /aspect-ratio:\s*1/.test(hand), 'min-width ' + px(hand, 'min-width'));
const spot = rule('#lesson .stg-spot');
check('Touch size: a spot on the patient in a room lesson (#lesson .stg-spot) is at least 44 x 44 px', px(spot, 'width') >= 44 && px(spot, 'height') >= 44, px(spot, 'width') + ' x ' + px(spot, 'height'));
// Dec 5 fix (found on Jason's PC): the hint words over the floor must let taps through, or tap-to-walk fails under them for 8 s
check("The hint words over the floor let a tap through to the floor (#hint pointer-events:none)", /pointer-events:\s*none/.test(rule('#hint') || ''));
// .say sits inside a line of text: its negative margin must still cancel the growth, so lines don't get taller
const say = rule('#lesson .say'), sayMargins = say ? [...say.matchAll(/margin:\s*-(\d+)px 0/g)] : [], sayMargin = sayMargins[sayMargins.length - 1];
check('The 44 px read-aloud button keeps the line height it had at 40 px (the margin takes back the extra 4 px)', !!sayMargin && px(say, 'min-height') - 2 * +sayMargin[1] === 40 - 2 * 10, say && sayMargin ? 'min-height ' + px(say, 'min-height') + ', margin -' + sayMargin[1] : 'no margin');

// ---- 2. swatches: small ones keep their look, a tap at their edge still counts, and neighbours never overlap ----
const gapM = css.match(/#start \.mk > span:last-child\{[^}]*gap:(\d+)px/);
const edge = css.match(/#start \.swatch::after\{([^}]*)\}/);
const inset = edge && edge[1].match(/inset:\s*-(\d+(?:\.\d+)?)px/);
check('Swatches have an invisible tap edge (#start .swatch::after)', !!(edge && inset && /content:\s*""/.test(edge[1]) && /position:\s*absolute/.test(edge[1]) && /#start \.swatch\{position:relative;\}/.test(css)));
check('The tap edge is at most half the gap between swatches, so a tap never lands on two', !!(gapM && inset) && 2 * +inset[1] <= +gapM[1], gapM && inset ? 'gap ' + gapM[1] + 'px, edge ' + inset[1] + 'px each side' : 'missing');
const smallest = Math.min(...[...css.matchAll(/#start \.swatch\{width:(\d+)px;height:(\d+)px;\}/g)].map((m) => Math.min(+m[1], +m[2])));
const full = rule('#start .swatch'), fullW = full && +(full.match(/width:(\d+)px/) || [, 0])[1];
check('A start-screen swatch at its normal size (' + fullW + ' px) has a tap area of at least 44 px with its edge', fullW + 2 * (inset ? +inset[1] : 0) >= 44, fullW + 'px + 2 x ' + (inset ? inset[1] : 0) + 'px');
check('Even the smallest swatch (landscape phone) has a tap area of at least 38 px', smallest + 2 * (inset ? +inset[1] : 0) >= 38, smallest + 'px + 2 x ' + (inset ? inset[1] : 0) + 'px');
check("The tap edge doesn't eat the selected swatch's yellow ring (it is an outline, drawn outside the box)", /\.swatch\.sel\{outline:/.test(css));
// the swatch rows are spans with role=button: they must be reachable and work from the keyboard
const pick = (text.match(/function pickRow\([\s\S]*?\n {2}\}/) || [''])[0];
check('Swatches can be reached and picked from the keyboard (role, label, pressed state, tabIndex, Enter/Space)', /setAttribute\("role", "button"\)/.test(pick) && /setAttribute\("aria-label"/.test(pick) && /setAttribute\("aria-pressed"/.test(pick) && /tabIndex = 0/.test(pick) && /e\.key === "Enter" \|\| e\.key === " "/.test(pick));

// ---- 3. every button has a name: words, an aria-label, or (for the pointer-only drag hands) is hidden from screen readers ----
const unnamed = [];
let buttons = 0;
for (const m of text.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
  buttons++;
  const attrs = m[1], body = m[2];
  if (/aria-label=/.test(attrs) || /aria-hidden="true"/.test(attrs)) continue;
  if (/'\s*\+|\+\s*'|"\s*\+|\+\s*"/.test(body)) continue;   // filled in from the lesson's own words at run time
  const words = body.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, '');
  if (!/[A-Za-z]/.test(words)) unnamed.push(m[0].slice(0, 80));
}
check('Every <button> written in the page has words or an aria-label (' + buttons + ' buttons)', buttons > 50 && unnamed.length === 0, unnamed.join(' | '));
const made = [...text.matchAll(/var (\w+) = document\.createElement\("button"\);([\s\S]{0,700})/g)];
const madeUnnamed = made.filter((m) => {
  const v = m[1], after = m[2];
  return !new RegExp(v + '\\.(textContent|innerHTML) = [^;]*(label|text|Close|Bye|Bigger)|' + v + '\\.setAttribute\\("aria-(label|hidden)"').test(after);
}).map((m) => m[1]);
check('Every button made by the code (' + made.length + ') gets words, an aria-label, or aria-hidden', made.length >= 12 && madeUnnamed.length === 0, madeUnnamed.join(' '));
const handFn = (text.match(/function handButton\([\s\S]*?\n\}/) || [''])[0];
check('The drag hands are hidden from screen readers and out of the Tab order (the step\'s own buttons are the keyboard path)', /aria-hidden", "true"/.test(handFn) && /tabIndex = -1/.test(handFn));
check('The page can still be zoomed by pinching (no user-scalable=no or maximum-scale)', /<meta name="viewport"/.test(text) && !/user-scalable\s*=\s*no|maximum-scale/.test(text));
check('The page says its language (lang="en")', /<html lang="en">/.test(text));
check('Motion is calmed for players who ask for less (prefers-reduced-motion rules)', (css.match(/prefers-reduced-motion: reduce/g) || []).length >= 3);

// ---- 4. one fingerprint everywhere: the launcher, the playtest guide and the beta build name this exact file ----
const sha = crypto.createHash('sha256').update(file).digest('hex');
const ps1 = fs.readFileSync(path.join(root, 'tools', 'iphone-playtest', 'serve-iphone-playtest.ps1'), 'utf8');
check("The iPhone launcher's ExpectedSha256 is this file's SHA-256 (else it refuses to start)", ps1.includes("$ExpectedSha256 = '" + sha + "'"), sha.slice(0, 12) + '...');
check('The launcher stays plain ASCII', /^[\x00-\x7f]*$/.test(ps1));
const guide = fs.readFileSync(path.join(root, 'PLAYTEST-IPHONE-V25.md'), 'utf8');
check('The iPhone playtest guide names the same SHA-256', guide.includes(sha));
const branchesInGuideHead = [...guide.split('\n').slice(0, 4).join('\n').matchAll(/claude\/[a-z0-9-]+/g)].map((m) => m[0]);
check('The guide\'s first lines name one branch only (fetch and check out the same one)', new Set(branchesInGuideHead).size === 1, [...new Set(branchesInGuideHead)].join(' '));
const info = JSON.parse(fs.readFileSync(path.join(root, 'beta', 'BUILD-INFO.json'), 'utf8'));
check('beta/BUILD-INFO.json names the same SHA-256 (run node tools/build-beta.js after a change)', info.sha256 === sha);
check('The original game (index.html) is untouched (MD5 34077cf6...)', crypto.createHash('md5').update(fs.readFileSync(path.join(root, 'index.html'))).digest('hex') === '34077cf60a8c1626d8a2fc87e0fc8444');

console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' touch, accessibility and fingerprint checks (Node, no browser)');
process.exit(failed ? 1 : 0);
