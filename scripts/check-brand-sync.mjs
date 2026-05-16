#!/usr/bin/env node
/**
 * Verifies that lib/brand/brand.ts and app/globals.css agree on every
 * brand color. Parses BRAND.<key>.hsl literals from brand.ts and matches
 * them to --<key>: hsl(<channels>) in globals.css (light / :root block only).
 *
 * brand.ts stores bare HSL channels: "147 56% 23%"
 * globals.css stores full hsl() calls:  hsl(147 56% 23%)
 * This script strips the wrapper and compares the channel string.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const brandPath = path.join(root, 'lib/brand/brand.ts');
const cssPath = path.join(root, 'app/globals.css');

if (!fs.existsSync(brandPath)) {
  console.error(`Missing: ${brandPath}`);
  process.exit(1);
}
if (!fs.existsSync(cssPath)) {
  console.error(`Missing: ${cssPath}`);
  process.exit(1);
}

const brandSource = fs.readFileSync(brandPath, 'utf8');
const cssSource = fs.readFileSync(cssPath, 'utf8');

// Parse brand.ts: extract blocks like  key: { hex: "#...", hsl: "h s% l%", rgb: "..." }
const blockRe = /(\w+)\s*:\s*\{\s*hex:\s*"(#[0-9a-fA-F]{6})"\s*,\s*hsl:\s*"([^"]+)"/g;
const brandColors = {};
let m;
while ((m = blockRe.exec(brandSource)) !== null) {
  brandColors[m[1]] = { hex: m[2], hsl: m[3].trim() };
}

// CSS variable → brand key mapping
const VAR_MAP = {
  primary: '--primary',
  secondary: '--secondary',
  primaryForeground: '--primary-foreground',
  secondaryForeground: '--secondary-foreground',
};

// Parse :root block from globals.css (stop before .dark)
const rootBlock = cssSource.split(/\.dark\s*\{/)[0];

// Match --var-name: hsl(channels);  or  --var-name: hsl(channels) ;
const cssVarRe = /--([a-z][a-z0-9-]*):\s*hsl\(([^)]+)\)\s*;/g;
const cssVars = {};
while ((m = cssVarRe.exec(rootBlock)) !== null) {
  cssVars[`--${m[1]}`] = m[2].trim();
}

const errors = [];

for (const [brandKey, cssVar] of Object.entries(VAR_MAP)) {
  const brand = brandColors[brandKey];
  const cssChannels = cssVars[cssVar];

  if (!brand) {
    errors.push(`brand.ts missing entry for key: ${brandKey}`);
    continue;
  }
  if (cssChannels === undefined) {
    errors.push(`globals.css :root block missing CSS variable: ${cssVar}`);
    continue;
  }

  // Normalise whitespace for comparison
  const brandNorm = brand.hsl.replace(/\s+/g, ' ').trim();
  const cssNorm = cssChannels.replace(/\s+/g, ' ').trim();

  if (brandNorm !== cssNorm) {
    errors.push(
      `Color mismatch for "${brandKey}": ` +
      `brand.ts hsl="${brandNorm}" vs ${cssVar} in globals.css hsl("${cssNorm}")`
    );
  }
}

if (errors.length > 0) {
  console.error('Brand-sync check FAILED:');
  errors.forEach(e => console.error('  - ' + e));
  process.exit(1);
}

console.log(
  `OK — brand.ts and globals.css are in sync (${Object.keys(VAR_MAP).length} colors checked)`
);
