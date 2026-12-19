# src/ — authoring sources for cartoon-demo.html

`cartoon-demo.html` is the shipped game: one self-contained HTML file with no runtime build
step. This directory holds its authoring sources. `node tools/build-game.js` re-assembles the
exact same file from them — byte-for-byte, verified by SHA-256.

## Layout

```
src/shell/head.html          lines 1-691    HTML/CSS head (up to but excluding script 1)
src/shell/three-inline.html  lines 692-701  complete script-1 block INCLUDING <script></script>
                                             (three.js r158, inlined verbatim)
src/shell/tail.html          lines 9208-9210 "\n", </body>, </html>
src/game/NN-name.js          lines 703-9206 the game code, split into 47 ordered modules
```

`tools/build-game.js` emits `<script>\n` (line 702) and `</script>\n` (line 9207) itself,
wrapping the concatenated game modules in one classic script block exactly as the original.
Module files contain ONLY game code — never `<script>` tags.

## How to edit game code

1. Edit the relevant module in `src/game/`.
2. Run `node tools/build-game.js` to regenerate `cartoon-demo.html`.
3. Run `node tools/build-game.js --check` — it must print BYTE-IDENTICAL (exit 0).
4. Only if the SHA-256 actually changed, run `node tools/update-csp.js` to refresh the CSP
   hashes in `_headers`. If the hash is unchanged, do NOT run it.

## Module ordering

The `NN-` prefix determines concatenation order (plain filename sort). To insert a new
section, pick a number between its neighbours (e.g. `12a-foo.js` sorts after `12-…` and
before `13-…`). To move a section, renumber. Every `// ----------` banner comment must stay
with its own section — tools and tests anchor on them.

## Warning: exact-source-text anchors

`tools/case-block.js`, `tools/export-lesson-text.js`, `tools/export-activity-text.js` and the
Node test suites match exact source text in the rebuilt file: `var LESSONS = [`, case objects'
`id:"…"` forms, `var SPEAK = (function(){` … `\n})();`, the `// ----------` line banners, and
functions like `openEcg(`, `xrSvg(`, `var STAGE = `, `var LIFE = `. Do not reformat, reorder,
rename or "clean up" any game code — the build must stay byte-identical to the committed
`cartoon-demo.html` unless a real behaviour change is intended (and then `_headers` must be
updated via `tools/update-csp.js`).

## Reproducibility

`tools/extract-game.js` is the one-time extractor that produced this directory from the
original monolith. Re-running it regenerates `src/` from `cartoon-demo.html` and verifies
byte-identity. (Module filenames may be manually cleaned up afterwards; only the file
contents and their sort order matter for the build.)
