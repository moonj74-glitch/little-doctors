'use strict';
// Recomputes the sha256 hashes of index.html's inline <script> blocks and writes them into _headers.
// Run after ANY change to index.html's scripts:  node tools/update-csp-hashes.js
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => "'sha256-" + crypto.createHash('sha256').update(m[1], 'utf8').digest('base64') + "'");
const file = path.join(root, '_headers');
const before = fs.readFileSync(file, 'utf8');
const after = before.replace(/script-src 'self'( 'sha256-[A-Za-z0-9+/=]+')+/, "script-src 'self' " + hashes.join(' '));
if (after === before && !hashes.every((h) => before.includes(h))) throw new Error('script-src not found in _headers');
fs.writeFileSync(file, after);
console.log((after === before ? 'unchanged: ' : 'updated: ') + hashes.join(' '));
