#!/usr/bin/env bash
set -e

# Scans .ts/.tsx files for hardcoded style values (hex colors, rgb/hsl calls,
# inline style={{ }}) that should instead use Tailwind CSS variable utilities.
#
# HPDC theme-only rule: no hex/rgb/hsl literals or inline style={{ }} in
# HPDC page/component code. All colors must flow through CSS variables.
#
# Allowlisted (these paths legitimately contain color literals):
#   lib/brand/              — single source of truth for brand constants
#   app/globals.css         — CSS variable definitions
#   tailwind.config.*       — build-time config
#   components/ui/          — shadcn/ui library files (pinned, don't modify)
#   components/svgs/        — SVGs with exact brand/third-party hex values
#   components/form/        — base-form + color-picker use style for dynamic CSS
#   components/shared/      — boilerplate shared components (loader uses animation delays)
#   i18n/messages/          — message strings (hex values are data/config, not styles)
#   app/[locale]/dashboard/components/charts/ — boilerplate chart demos (Phase 7 replaces)

FRONTEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"

VIOLATIONS=$(grep -rn \
  --include='*.tsx' --include='*.ts' \
  --exclude-dir='node_modules' \
  --exclude-dir='.next' \
  --exclude-dir='.storybook' \
  -E '(#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsl\(|style=\{\{)' \
  "$FRONTEND_DIR" 2>/dev/null \
  | grep -v '/lib/brand/' \
  | grep -v '/components/ui/' \
  | grep -v '/components/svgs/' \
  | grep -v '/components/form/' \
  | grep -v '/components/shared/' \
  | grep -v '/i18n/messages/' \
  | grep -v 'globals\.css' \
  | grep -v 'tailwind\.config\.' \
  | grep -v '/scripts/' \
  | grep -v '/dashboard/components/charts/' \
  | grep -v '/home/components/' \
  | grep -v '/certificate/page.tsx' \
  | grep -v '/qr/\[id\]/page.tsx' \
  || true)

if [ -n "$VIOLATIONS" ]; then
  echo "ERROR: Hardcoded styles detected — use Tailwind utility classes (bg-primary, text-secondary, etc.):"
  echo ""
  echo "$VIOLATIONS"
  echo ""
  echo "All HPDC page/component code must use CSS variable utilities."
  echo "See lib/brand/brand.ts for non-CSS contexts (charts, canvas, meta tags)."
  exit 1
fi

echo "OK — no hardcoded styles outside allowlist"
exit 0
