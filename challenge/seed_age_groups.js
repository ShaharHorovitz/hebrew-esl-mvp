#!/usr/bin/env node
// One-shot seed: inject `ageGroups: [...]` into every entry of src/data/words.ts.
// Heuristic: difficulty 1 → all three age groups, 2 → middle+teen, 3 → teen.

const fs = require('fs');
const path = require('path');

const WORDS_PATH = path.join(__dirname, '..', 'src', 'data', 'words.ts');

const groupsForDifficulty = (d) => {
  if (d === 1) return ['young', 'middle', 'teen'];
  if (d === 2) return ['middle', 'teen'];
  return ['teen'];
};

const formatGroups = (groups) =>
  '[' + groups.map((g) => `"${g}"`).join(', ') + ']';

const src = fs.readFileSync(WORDS_PATH, 'utf8');

const lineRe = /^(\s*)\{ word: "([^"]+)", hebrew: "([^"]+)", category: "([^"]+)", difficulty: (\d)( *)\}(,?)\s*$/;

let touched = 0;
let skippedAlreadyTagged = 0;

const out = src
  .split('\n')
  .map((line) => {
    if (line.includes('ageGroups')) {
      skippedAlreadyTagged++;
      return line;
    }
    const m = line.match(lineRe);
    if (!m) return line;
    const [, indent, word, hebrew, category, diffStr, , trailingComma] = m;
    const groups = groupsForDifficulty(Number(diffStr));
    touched++;
    return `${indent}{ word: "${word}", hebrew: "${hebrew}", category: "${category}", difficulty: ${diffStr}, ageGroups: ${formatGroups(groups)} }${trailingComma}`;
  })
  .join('\n');

fs.writeFileSync(WORDS_PATH, out);

console.log(`Seeded ageGroups on ${touched} entries (skipped ${skippedAlreadyTagged} already-tagged).`);
