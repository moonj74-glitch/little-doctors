// Recomputes the script hashes in _headers (Content-Security-Policy script-src) from the inline <script> blocks of
// index.html, nes-demo.html and cartoon-demo.html. Run it from the repository root after ANY change inside a <script> block:
//   node tools/update-csp.js
// Without it the browser blocks the changed script when the page is served with _headers (the tests serve it that way).
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const root = path.join(__dirname, '..');
const hash = (t) => "'sha256-" + crypto.createHash('sha256').update(t, 'utf8').digest('base64') + "'";
const blocks = (f) => [...fs.readFileSync(path.join(root, f), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const file = path.join(root, '_headers');
let h = fs.readFileSync(file, 'utf8');
const uniq = [...new Set(['index.html', 'nes-demo.html', 'cartoon-demo.html'].flatMap((f) => blocks(f).map(hash)))];
const next = h.replace(/script-src 'self'( 'sha256-[A-Za-z0-9+\/=]+')+/, "script-src 'self' " + uniq.join(' '));
if (next === h) console.log('CSP script hashes already up to date (' + uniq.length + ').');
else { fs.writeFileSync(file, next); console.log('CSP script hashes updated (' + uniq.length + ').'); }
