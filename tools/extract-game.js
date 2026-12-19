'use strict';
// One-time extractor: splits the cartoon-demo.html monolith into src/ authoring modules.
// Kept for reproducibility — documents exactly how src/ was produced from the original file.
//   node tools/extract-game.js
//
// Method:
//   1. Read cartoon-demo.html as utf8, split into lines KEEPING each line's trailing "\n"
//      (the file is pure LF, ends with a trailing newline, no CRLF anywhere).
//   2. Shell boundaries (0-indexed into the line array):
//        head.html         lines[0..690]    (file lines 1-691: HTML/CSS head)
//        three-inline.html lines[691..700]  (file lines 692-701: complete script-1 block
//                                            including its <script> and </script> tags)
//        script-2 <script> lines[701]        (file line 702: "<script>\n" — emitted by build-game.js)
//        game code         lines[702..9205] (file lines 703-9206: the game, split into modules)
//        script-2 </script> lines[9206]     (file line 9207: "</script>\n" — emitted by build-game.js)
//        tail.html         lines[9207..9209] (file lines 9208-9210: "\n", "</body>\n", "</html>\n")
//   3. Inside the game code, split at every "// ----------" banner line, at the CASES array
//      opening, and at case-object boundaries inside CASES (the ~2,800-line block with no
//      banners). Cases are grouped 6 per module. Every banner comment stays with its section.
//   4. Write each segment as a file. Concatenating head + three-inline + "<script>\n" + all
//      game modules in NN order + "</script>\n" + tail must reproduce the original bytes exactly.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'cartoon-demo.html'), 'utf8');

// Split into lines, each keeping its trailing "\n". Round-trip: lines.join('') === html.
const lines = html.match(/[^\n]*\n|[^\n]+$/g);
if (lines.join('') !== html) throw new Error('line split does not round-trip');
if (html.includes('\r')) throw new Error('unexpected CR byte — file must be pure LF');

// ---- shell boundaries (verified against the known structure) ----
const HEAD_END = 691;        // lines[0..690]  = file lines 1-691
const THREE_END = 701;       // lines[691..700] = file lines 692-701
const GAME_START = 702;      // lines[702]     = file line 703 (first game-code line)
const GAME_END = 9206;       // lines[9205]    = file line 9206 (last game-code line); lines[9206] = "</script>\n"
const TAIL_START = 9207;     // lines[9207..9209] = file lines 9208-9210

if (lines[691] !== '<script>\n') throw new Error('line 692 is not <script>');
if (lines[700] !== '</script>\n') throw new Error('line 701 is not </script>');
if (lines[701] !== '<script>\n') throw new Error('line 702 is not <script>');
if (lines[9206] !== '</script>\n') throw new Error('line 9207 is not </script>');

// ---- find split points inside the game code ----
// A split point is a 0-indexed line number where a NEW module starts.
const splits = new Set();

// 3a. Every "// ----------" banner line inside the game code starts a new module.
//     Also matches the "// ------…------ Name:" long-dash banners (Respiratory, Dentistry).
for (let i = GAME_START; i < GAME_END; i++) {
  if (lines[i].includes('// ----------') || /^\/\/ -{10,}\s+\S/.test(lines[i])) splits.add(i);
}

// 3b. Locate the CASES array and split it into 6-case chunks.
let casesStart = -1, casesEnd = -1;
for (let i = GAME_START; i < GAME_END; i++) {
  if (lines[i].startsWith('  var CASES = [')) { casesStart = i; break; }
}
for (let i = casesStart; i < GAME_END; i++) {
  if (lines[i].startsWith('  }];')) { casesEnd = i; break; }
}
if (casesStart < 0 || casesEnd < 0) throw new Error('CASES array not found');

// The CASES opening line itself starts a new module (separating it from the hands-on code).
splits.add(casesStart);

// Case boundaries: the line before each '    id:"' line inside the CASES array.
// Patterns: '{\n' on its own line (cases 2-20) or '  }, {\n' (cases 21-36).
// caseBoundaries[k] is the split line for case (k+2); case 1 starts at casesStart.
const caseBoundaries = [];
for (let i = casesStart + 1; i <= casesEnd; i++) {
  if (lines[i].startsWith('    id:"')) caseBoundaries.push(i - 1);
}
// Group 6 cases per module: split before cases 7, 13, 19, 25, 31.
// caseBoundaries[0]=case2 … caseBoundaries[5]=case7, [11]=case13, [17]=case19, [23]=case25, [29]=case31.
for (const c of [5, 11, 17, 23, 29]) {
  if (c < caseBoundaries.length) splits.add(caseBoundaries[c]);
}

const uniqueSplits = [...splits].sort((a, b) => a - b);

// ---- build module list ----
const boundaries = [GAME_START, ...uniqueSplits.filter((s) => s > GAME_START), GAME_END];

// Explicit filename overrides: the authoritative module names as committed in src/game/.
// The auto-derived names above are close but were manually cleaned up after the first
// extraction; this map makes re-running the extractor reproduce the committed names exactly.
// Key: module index (0-based). Value: the name portion after the "NN-" prefix.
const NAME_OVERRIDES = {
  3:  'merged-geometry',
  4:  'textures',
  15: 'read-aloud',
  20: 'app-shell-stand-ins',
  26: 'shared-step-frame',
  27: 'compare-pictures',
  36: 'cases-07-12',
  37: 'cases-13-18',
  38: 'cases-19-24',
  39: 'cases-25-30',
  40: 'cases-31-36',
  41: 'lessons',
  42: 'v18-steps-on-patient',
  45: 'thank-you-wall',
};

// Clean short name for each module, derived from its first line.
function moduleName(idx, startLine, endLine) {
  if (NAME_OVERRIDES[idx]) {
    return String(idx).padStart(2, '0') + '-' + NAME_OVERRIDES[idx];
  }
  const first = lines[startLine] || '';
  let name = '';

  // Long-dash banner: "// ------…------ Name: description" (Respiratory, Dentistry).
  // Must be tried BEFORE the short-dash regex, which would otherwise capture a single '-'.
  let m = first.match(/^\/\/ -{10,}\s+([^:]+):/);
  if (m) {
    name = m[1];
  } else {
    // Short-dash banner: "// ---------- name ----------" (possibly doubled on one line).
    m = first.match(/\/\/ -{5,}\s*([^-][^-]*?)\s*-{5,}/);
    if (m) name = m[1];
  }

  if (name) {
    // Strip parenthetical/after-semicolon detail, then slugify.
    name = name.split('(')[0].split(';')[0].trim();
    name = name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 40)
      .replace(/-+$/g, '');
  } else if (first.startsWith('  var CASES = [')) {
    name = 'cases-01-06';
  } else if (first === '{\n' || first.startsWith('  }, {')) {
    // Case-chunk module: collect the case ids in this chunk and name from the first one.
    const ids = [];
    for (let i = startLine; i < endLine; i++) {
      const idm = lines[i].match(/^    id:"([a-z]+-[a-z]+)"/);
      if (idm) ids.push(idm[1]);
    }
    if (ids.length) {
      const dept = ids[0].split('-')[0];
      const nums = ids.map((id) => id.split('-')[1]);
      name = 'cases-' + dept + '-' + nums[0] + '-to-' + nums[nums.length - 1];
    } else {
      name = 'cases';
    }
  } else if (first.startsWith('/*')) {
    name = 'header';
  } else {
    name = first.trim().substring(0, 24).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  return String(idx).padStart(2, '0') + '-' + (name || 'section');
}

// ---- write files ----
const srcDir = path.join(root, 'src');
const shellDir = path.join(srcDir, 'shell');
const gameDir = path.join(srcDir, 'game');
fs.mkdirSync(shellDir, { recursive: true });
fs.mkdirSync(gameDir, { recursive: true });

// Clean out any previous game modules so stale files don't linger.
for (const f of fs.readdirSync(gameDir)) fs.unlinkSync(path.join(gameDir, f));

// Shell files.
fs.writeFileSync(path.join(shellDir, 'head.html'), lines.slice(0, HEAD_END).join(''), 'utf8');
fs.writeFileSync(path.join(shellDir, 'three-inline.html'), lines.slice(HEAD_END, THREE_END).join(''), 'utf8');
fs.writeFileSync(path.join(shellDir, 'tail.html'), lines.slice(TAIL_START).join(''), 'utf8');

// Game modules.
const manifest = [];
for (let m = 0; m < boundaries.length - 1; m++) {
  const start = boundaries[m];
  const end = boundaries[m + 1];
  const content = lines.slice(start, end).join('');
  const name = moduleName(m, start, end);
  const filename = name + '.js';
  fs.writeFileSync(path.join(gameDir, filename), content, 'utf8');
  manifest.push({
    file: filename,
    startLine: start + 1,
    endLine: end,
    lines: end - start,
    bytes: Buffer.byteLength(content, 'utf8'),
    firstLine: (lines[start] || '').trim().substring(0, 60),
  });
}

// ---- verify round-trip ----
const gameModules = fs.readdirSync(gameDir).filter((f) => f.endsWith('.js')).sort();
let rebuilt = '';
rebuilt += fs.readFileSync(path.join(shellDir, 'head.html'), 'utf8');
rebuilt += fs.readFileSync(path.join(shellDir, 'three-inline.html'), 'utf8');
rebuilt += '<script>\n';
for (const f of gameModules) rebuilt += fs.readFileSync(path.join(gameDir, f), 'utf8');
rebuilt += '</script>\n';
rebuilt += fs.readFileSync(path.join(shellDir, 'tail.html'), 'utf8');

const origHash = crypto.createHash('sha256').update(html, 'utf8').digest('hex');
const newHash = crypto.createHash('sha256').update(rebuilt, 'utf8').digest('hex');

console.log('modules written:', gameModules.length);
console.log('original SHA-256:', origHash);
console.log('rebuilt  SHA-256:', newHash);
if (origHash !== newHash) {
  let off = 0;
  while (off < Math.min(html.length, rebuilt.length) && html[off] === rebuilt[off]) off++;
  console.error('MISMATCH at byte offset ' + off);
  console.error('original: ' + JSON.stringify(html.substring(Math.max(0, off - 40), off + 40)));
  console.error('rebuilt:  ' + JSON.stringify(rebuilt.substring(Math.max(0, off - 40), off + 40)));
  process.exit(1);
}
console.log('BYTE-IDENTICAL — round-trip verified.');

console.log('\nmodule manifest:');
for (const m of manifest) {
  console.log('  ' + m.file.padEnd(40) + ' lines ' + String(m.startLine).padStart(5) + '-' + String(m.endLine).padStart(5) +
    ' (' + String(m.lines).padStart(5) + ' L, ' + String(m.bytes).padStart(7) + ' B)  ' + m.firstLine);
}
