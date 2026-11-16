'use strict';
// Returns the exact source text of one case object ({ ... }) from a game file, by matching braces outside strings.
// Used to copy cases from the original game (index.html) into the 3D hospital unchanged, and by the tests to prove they match.
function caseBlock(src, id) {
  const at = src.indexOf('id:"' + id + '"'); if (at < 0) return null;
  const start = src.lastIndexOf('{', at); let depth = 0, q = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(start, i + 1);
  }
  return null;
}
module.exports = { caseBlock };
