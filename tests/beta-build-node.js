'use strict';
// LD BETA v1: checks the public-beta folder (beta/) built by tools/build-beta.js. Node only, no browser.
//   node tools/build-beta.js && node tests/beta-build-node.js
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..'), beta = path.join(root, 'beta');
let checks = 0, failed = 0;
const check = (name, ok, extra) => { checks++; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (extra ? '  :: ' + extra : '')); };
const files = fs.readdirSync(beta).sort();
check('The beta folder holds only the game, its headers, its build info and its README', JSON.stringify(files) === JSON.stringify(['BUILD-INFO.json', 'README.md', '_headers', 'index.html']), files.join(' '));
const game = fs.readFileSync(path.join(beta, 'index.html')), src = fs.readFileSync(path.join(root, 'cartoon-demo.html'));
check('beta/index.html is exactly the current cartoon-demo.html (rebuild if this fails)', Buffer.compare(game, src) === 0);
const info = JSON.parse(fs.readFileSync(path.join(beta, 'BUILD-INFO.json'), 'utf8'));
check('BUILD-INFO.json gives the right SHA-256', info.sha256 === crypto.createHash('sha256').update(game).digest('hex'));
check('BUILD-INFO.json says it is a candidate, not cleared for release', /CANDIDATE/.test(info.status) && /clinician/.test(info.status));
const text = game.toString('utf8'), headers = fs.readFileSync(path.join(beta, '_headers'), 'utf8');
check('beta/_headers is the repository\'s _headers', headers === fs.readFileSync(path.join(root, '_headers'), 'utf8'));
// every inline script's hash is allowed by the CSP, and nothing else may run or connect
const scripts = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => "'sha256-" + crypto.createHash('sha256').update(m[1], 'utf8').digest('base64') + "'");
check('Every inline script is allowed by its hash in the CSP', scripts.length === 2 && scripts.every((h) => headers.includes(h)), scripts.join(' '));
check('No outside scripts, frames or connections', !/<script[^>]+src=|<iframe|<link[^>]+href="https?:/i.test(text) && /connect-src 'none'/.test(headers) && /frame-ancestors 'none'/.test(headers));
const gameScript = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1];   // the first script is three.js r158 (its loaders are never called; the CSP blocks connections anyway)
check('No fetch, XHR, WebSocket or beacon calls in the game\'s own code', !/\bfetch\(|XMLHttpRequest|new WebSocket|sendBeacon/.test(gameScript));
// privacy: no personal details, local paths, addresses, emails or phone numbers
const personal = [/jason/i, /penny/i, /\bmoon\b/i, /moonj74/i, /hotmail|gmail|outlook\.com/i, /[A-Z]:\\\\?Users/i, /\/home\/[a-z]/, /\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/, /\bmesa\b|\bpayson\b|creston/i, /warrior songs/i, /localhost|127\.0\.0\.1|192\.168\./];
const hits = personal.filter((re) => re.test(text)).map(String);
check('No personal names, emails, phone numbers, home paths or local addresses', hits.length === 0, hits.join(' '));
const emails = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
check('No email addresses at all', emails.length === 0, emails.slice(0, 5).join(' '));
// no saves: the game only ever reads progress from the player's own browser; nothing is pre-filled
check('No saved progress is built in (the save is only read from the browser\'s own storage)', !/"lessons"\s*:\s*\{\s*"[a-z]+-\d"/.test(text) && !/localStorage\.setItem\(\s*SAVE_KEY\s*,\s*['"`]\{/.test(text));
check('The beta save fix is in the build (a damaged save is kept, not lost)', /function readableSave\(/.test(text) && /\.unreadable/.test(text));
const urls = [...new Set((text.match(/https?:\/\/[a-z0-9.-]+/gi) || []).map((u) => u.toLowerCase().replace(/^https?:\/\//, '')))].sort();
check('The only web addresses are citations and three.js notes and the SVG/XHTML namespace (never loaded)', urls.every((u) => /kidshealth\.org|medlineplus\.gov|cdc\.gov|aao\.org|healthychildren\.org|myplate\.gov|nationwidechildrens\.org|denverhealth\.org|threejs\.org|nih\.gov|nhs\.uk|^www\.w3\.org$/.test(u)), urls.join(' '));
console.log((failed ? 'FAILED ' + failed + ' of ' : 'ALL PASSED: ') + checks + ' beta build checks (Node, no browser)');
process.exit(failed ? 1 : 0);
