'use strict';
// LD BETA v1: builds the public-beta folder `beta/` from the 3D hospital, ready to host as a static site for playtesters.
//   node tools/build-beta.js
// beta/index.html is a byte-for-byte copy of cartoon-demo.html (so every test of the game is a test of the beta), served with the
// same security headers. Nothing personal and no saves go in: a player's progress lives only in their own browser. The original
// game (index.html), the NES demo, tests, QA logs and docs are left out. Building the folder publishes nothing; hosting is Jason's call.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), { execSync } = require('node:child_process');
const root = path.join(__dirname, '..'), out = path.join(root, 'beta');
const game = fs.readFileSync(path.join(root, 'cartoon-demo.html')), headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');
let commit = 'unknown'; try { commit = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim(); } catch (e) {}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), game);
fs.writeFileSync(path.join(out, '_headers'), headers);
const info = { build: 'LD BETA v1', game: '3D hospital v25 + beta save fix + Dec 11 touch fixes', source: 'cartoon-demo.html', sourceCommitWhenBuilt: commit,
  sha256: crypto.createHash('sha256').update(game).digest('hex'), lessons: 40, departments: 12,
  status: 'Public beta CANDIDATE. Not cleared for public release: clinician review, Jason\'s playtest and his release approval are still open.' };
fs.writeFileSync(path.join(out, 'BUILD-INFO.json'), JSON.stringify(info, null, 2) + '\n');
console.log('Built beta/: index.html (' + game.length + ' bytes, sha256 ' + info.sha256.slice(0, 12) + '...), _headers, BUILD-INFO.json');
