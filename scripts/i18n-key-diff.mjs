#!/usr/bin/env node
/**
 * Compares i18n/messages/en/* with i18n/messages/ar/* and fails on drift:
 *   - a module file present in one locale but missing in the other
 *   - a top-level key present in one locale's module but not the other's
 *
 * Message files are TypeScript (.ts) that export a default object literal.
 * To avoid a full TS runtime we use a lightweight regex extractor that reads
 * top-level keys from `const X = { key: ... }` patterns.
 * This is intentionally conservative — it catches missing keys at the top
 * level and missing files; nested drift is caught in code review.
 *
 * JSON message files (.json) are also supported for future migration.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const enDir = path.join(root, 'i18n/messages/en');
const arDir = path.join(root, 'i18n/messages/ar');

function bail(msg) {
  console.error(msg);
  process.exit(1);
}

if (!fs.existsSync(enDir)) bail(`Missing locale directory: ${enDir}`);
if (!fs.existsSync(arDir)) bail(`Missing locale directory: ${arDir}`);

/**
 * List message module names (basename without extension) in a directory.
 * Excludes index.ts and keys.ts (meta files, not message bundles).
 */
function listModules(dir) {
  return fs.readdirSync(dir)
    .filter(f => (f.endsWith('.ts') || f.endsWith('.json')) && f !== 'index.ts' && f !== 'keys.ts')
    .map(f => f.replace(/\.(ts|json)$/, ''))
    .sort();
}

/**
 * Extract the top-level keys from a message module source file.
 * Works for both:
 *   export default { key1: ..., key2: ... } as const;
 *   const messages = { key1: ..., key2: ... }; export default messages;
 * Returns a sorted string[] of key names.
 */
function extractTopLevelKeys(filepath) {
  if (filepath.endsWith('.json')) {
    const obj = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    return Object.keys(obj).sort();
  }

  const src = fs.readFileSync(filepath, 'utf8');

  // Remove single-line and multi-line comments to avoid false matches
  const stripped = src
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  // Find the outermost object literal being exported (default export or last `= {`)
  // Strategy: locate the first `{` after `export default` or `= {`, then
  // extract all top-level `identifier:` keys (depth=1 inside that object).
  const exportDefaultMatch = stripped.match(/export\s+default\s*\{([\s\S]*)\}/);
  const assignMatch = stripped.match(/=\s*\{([\s\S]*)\}\s*(?:as\s+const)?[;\s]*(?:export|$)/);

  const body = exportDefaultMatch
    ? extractObjectBody(exportDefaultMatch[0])
    : assignMatch
    ? extractObjectBody(assignMatch[0])
    : null;

  if (!body) return [];

  // Extract top-level keys: lines that start (after indent) with identifier + ':'
  // This covers quoted ("key":) and unquoted (key:) forms.
  const keyRe = /^\s*(?:"([^"]+)"|'([^']+)'|([a-zA-Z_$][a-zA-Z0-9_$]*))\s*:/gm;
  const keys = new Set();
  let km;
  while ((km = keyRe.exec(body)) !== null) {
    const k = km[1] ?? km[2] ?? km[3];
    if (k) keys.add(k);
  }
  return [...keys].sort();
}

/**
 * Given a string starting with `... {`, find the matching `}` and return
 * the content between the outer braces (one level deep), tracking nesting.
 */
function extractObjectBody(str) {
  let depth = 0;
  let start = -1;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '{') {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (str[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        return str.slice(start, i);
      }
    }
  }
  return null;
}

const enModules = listModules(enDir);
const arModules = listModules(arDir);

const onlyInEn = enModules.filter(m => !arModules.includes(m));
const onlyInAr = arModules.filter(m => !enModules.includes(m));
const shared = enModules.filter(m => arModules.includes(m));

const errors = [];

if (onlyInEn.length) {
  errors.push(`Module files only in en: ${onlyInEn.join(', ')}`);
}
if (onlyInAr.length) {
  errors.push(`Module files only in ar: ${onlyInAr.join(', ')}`);
}

// Compare top-level keys for modules present in both locales
for (const mod of shared) {
  const enFile = fs.existsSync(path.join(enDir, `${mod}.ts`))
    ? path.join(enDir, `${mod}.ts`)
    : path.join(enDir, `${mod}.json`);
  const arFile = fs.existsSync(path.join(arDir, `${mod}.ts`))
    ? path.join(arDir, `${mod}.ts`)
    : path.join(arDir, `${mod}.json`);

  const enKeys = extractTopLevelKeys(enFile);
  const arKeys = extractTopLevelKeys(arFile);

  const missingInAr = enKeys.filter(k => !arKeys.includes(k));
  const missingInEn = arKeys.filter(k => !enKeys.includes(k));

  if (missingInAr.length) {
    errors.push(`[${mod}] Keys in en but missing in ar: ${missingInAr.join(', ')}`);
  }
  if (missingInEn.length) {
    errors.push(`[${mod}] Keys in ar but missing in en: ${missingInEn.join(', ')}`);
  }
}

if (errors.length > 0) {
  console.error('i18n key drift detected:');
  errors.forEach(e => console.error('  - ' + e));
  process.exit(1);
}

const totalKeys = shared.reduce((sum, mod) => {
  const enFile = fs.existsSync(path.join(enDir, `${mod}.ts`))
    ? path.join(enDir, `${mod}.ts`)
    : path.join(enDir, `${mod}.json`);
  return sum + extractTopLevelKeys(enFile).length;
}, 0);

console.log(
  `OK — i18n keys match across en and ar ` +
  `(${shared.length} modules, ~${totalKeys} top-level keys checked)`
);
