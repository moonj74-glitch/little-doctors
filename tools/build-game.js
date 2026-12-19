'use strict';
// Rebuilds cartoon-demo.html from the src/ authoring modules. No dependencies.
//
//   node tools/build-game.js           — writes cartoon-demo.html
//   node tools/build-game.js --check   — rebuilds in memory, exits 0 only if byte-identical
//                                         to the on-disk file (prints SHA-256 both ways)
//
// Assembly order (must reproduce the original monolith byte-for-byte):
//
//   src/shell/head.html          file lines 1-691    HTML/CSS head, up to but excluding script 1
//   src/shell/three-inline.html  file lines 692-701  complete script-1 block, INCLUDING its
//                                                     <script> and </script> tags (three.js r158)
//   "<script>\n"                 file line 702       script-2 opening tag (emitted here)
//   src/game/*.js (NN order)     file lines 703-9206 the game code, one classic script block;
//                                                     modules are concatenated in filename order
//                                                     (the NN- prefix determines concat order)
//   "</script>\n"                file line 9207      script-2 closing tag (emitted here)
//   src/shell/tail.html          file lines 9208-9210 "\n", "</body>\n", "</html>\n"
//
// The original file is pure LF (no CRLF), utf8, and ends with a trailing newline after
// </html>. All reads/writes are utf8 with no line-ending conversion. Module files contain
// ONLY game code — no <script> tags; the tags are added here exactly as in the original.
//
// After any change that alters the rebuilt bytes, run `node tools/update-csp.js` (the CSP
// hashes in _headers cover the two inline script blocks). If the hash is unchanged, do not.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.join(__dirname, '..');
const shellDir = path.join(root, 'src', 'shell');
const gameDir = path.join(root, 'src', 'game');
const outFile = path.join(root, 'cartoon-demo.html');

const check = process.argv.includes('--check');

function readUtf8(p) {
  return fs.readFileSync(p, 'utf8');
}

function build() {
  const parts = [];
  parts.push(readUtf8(path.join(shellDir, 'head.html')));
  parts.push(readUtf8(path.join(shellDir, 'three-inline.html')));
  parts.push('<script>\n');
  const modules = fs.readdirSync(gameDir).filter((f) => f.endsWith('.js')).sort();
  if (modules.length === 0) throw new Error('no game modules found in src/game/');
  for (const f of modules) parts.push(readUtf8(path.join(gameDir, f)));
  parts.push('</script>\n');
  parts.push(readUtf8(path.join(shellDir, 'tail.html')));
  return { buf: Buffer.from(parts.join(''), 'utf8'), modules };
}

const { buf, modules } = build();
const newHash = crypto.createHash('sha256').update(buf).digest('hex');

if (check) {
  const onDisk = fs.readFileSync(outFile);
  const diskHash = crypto.createHash('sha256').update(onDisk).digest('hex');
  console.log('on-disk  SHA-256: ' + diskHash + '  (' + onDisk.length + ' bytes)');
  console.log('rebuilt  SHA-256: ' + newHash + '  (' + buf.length + ' bytes)');
  if (Buffer.compare(onDisk, buf) === 0) {
    console.log('BYTE-IDENTICAL — ' + modules.length + ' game modules, exit 0.');
    process.exit(0);
  }
  // Find first differing offset for diagnosis.
  let off = 0;
  const min = Math.min(onDisk.length, buf.length);
  while (off < min && onDisk[off] === buf[off]) off++;
  console.error('MISMATCH at byte offset ' + off + ' (of ' + onDisk.length + ' on-disk, ' + buf.length + ' rebuilt).');
  console.error('on-disk: ' + JSON.stringify(onDisk.slice(Math.max(0, off - 40), off + 40).toString('utf8')));
  console.error('rebuilt: ' + JSON.stringify(buf.slice(Math.max(0, off - 40), off + 40).toString('utf8')));
  process.exit(1);
}

fs.writeFileSync(outFile, buf);
console.log('Wrote cartoon-demo.html (' + buf.length + ' bytes, SHA-256 ' + newHash + ') from ' + modules.length + ' game modules.');
