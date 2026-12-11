# Little Doctors: public beta candidate (LD BETA v1)

**Status: a candidate, not a release.** Do not host it publicly until (1) a qualified clinician has reviewed the lesson wording
(`review/CLINICIAN-CHECKLIST.md`), (2) Jason has played it on a real phone, and (3) Jason has approved the release.

## What is in this folder

| File | What |
| --- | --- |
| `index.html` | The 3D hospital (Riverbend Kids' Hospital): 3 floors, 12 departments, 40 lessons, badges, titles and the Team Certificate. A byte-for-byte copy of `cartoon-demo.html`; one self-contained file, no server code, no outside services. |
| `_headers` | The security headers (Content-Security-Policy with the script hashes, no outside connections, no camera/microphone/location). Some static hosts read this file; GitHub Pages does not (see Hosting). |
| `BUILD-INFO.json` | Which source and commit it was built from, and the file's SHA-256. |

## Privacy

- No personal information and no saved progress are in the build (checked by `tests/beta-build-node.js`).
- A player's progress stays in their own browser (`localStorage`). The game makes no network requests (`connect-src 'none'`).
- The doctor's name a child types stays on their device. Playtesters should use a made-up name.

## Hosting (when Jason approves)

Any static host works: upload the three files. Open `index.html`. Rebuild with `node tools/build-beta.js` after any change to
`cartoon-demo.html`, then run `node tests/beta-build-node.js`.

Note (Dec 11, 2026): Jason's standing choice for free public hosting is **GitHub Pages**, which ignores `_headers`. Hosted there, the
game still works and still makes no network requests, but the browser would not get the security headers above. Putting the policy
into the page as a `<meta http-equiv="Content-Security-Policy">` tag is possible (frame-ancestors and X-Frame-Options can't be set that
way); that is a hosting decision, left for Jason and GPT, and nothing was changed for it.

## Playtester notes

- Works with touch (tap to walk, drag to look, pinch to zoom), mouse or keyboard (arrows/WASD, Space to use, Q/E turn, +/- zoom).
- Sound is off until the player turns it on. Read-aloud is in the sound panel.
- Lessons teach how the body works; they are not health advice for a real child.
