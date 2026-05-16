/**
 * HPDC brand constants — the single source of truth for canonical brand colors,
 * typography, and design tokens.
 *
 * ============================================================================
 * USAGE RULES (read before importing this file)
 * ============================================================================
 *
 * 1. Components MUST use Tailwind utility classes that resolve to the CSS
 *    variables defined in `app/globals.css` — e.g. `bg-primary`, `text-primary`,
 *    `border-border`, `text-secondary-foreground`. Do NOT import from this file
 *    in component code.
 *
 *    BAD:  <div style={{ background: BRAND.primary.hex }}>
 *    GOOD: <div className="bg-primary">
 *
 * 2. This file is the ONLY place in the entire codebase outside
 *    `app/globals.css` where hex / rgb / hsl color literals are allowed.
 *    The hardcoded-style audit (`scripts/check-no-hardcoded-styles.sh`) explicitly
 *    allowlists `lib/brand/`. Adding hex literals anywhere else fails the build.
 *
 * 3. Use these exports ONLY for non-CSS contexts where a Tailwind class is
 *    impossible:
 *      - chart libraries that take hex strings (recharts series colors)
 *      - SVG `fill`/`stroke` that can't be expressed via `currentColor`
 *      - `<canvas>` drawing (e.g. dynamic QR code backgrounds)
 *      - `<meta name="theme-color">` (browser chrome on mobile)
 *      - Open Graph image generation
 *      - Email template literals (when ported to BE-side rendering)
 *
 * ============================================================================
 * SYNC CONTRACT
 * ============================================================================
 *
 * The hex values here MUST match the HSL values in `app/globals.css`.
 * `scripts/check-brand-sync.mjs` parses both files on every build and fails
 * if they disagree. Wired into Phase 5's `npm run lint:brand`.
 *
 * To change a brand color:
 *   1. Update BOTH this file AND `app/globals.css` in the same commit.
 *   2. Run `npm run lint:brand` — must pass.
 *   3. Update `HPDC-CERT-SPEC.md` "Locked decisions → Brand colors" if the
 *      change is canonical (vs. just an additional shade).
 *
 * ============================================================================
 * COLOR REFERENCE (locked decision from HPDC-CERT-SPEC.md, 2026-05-15)
 * ============================================================================
 *
 * Primary deep green: #1a5c38 = hsl(147, 56%, 23%) = rgb(26, 92, 56)
 * Secondary gold:     #c5a028 = hsl(46, 66%, 46%)  = rgb(197, 160, 40)
 *
 * The original `Hpdc-Certificate-Verify` codebase had three drifting variants
 * (`#1A4D2E` inline, `#1a5c38` documented, HSL `147 56% 23%` rendered). We
 * standardized on the documented hex; inline drift gets rewritten to
 * `bg-primary` / `bg-secondary` Tailwind classes during the FE port.
 */

/**
 * A brand color expressed in three formats so the right one is reachable
 * regardless of the target context (CSS variables, chart libs, canvas, etc.).
 *
 * - `hex`: 6-char hex with leading `#`. Use for chart libs, canvas, meta tags.
 * - `hsl`: bare HSL components without the wrapping `hsl(...)`. Mirrors the
 *   format used in `app/globals.css` so a direct string compare verifies sync.
 * - `rgb`: bare RGB components without the wrapping `rgb(...)`. Used by anything
 *   that needs `rgba(..., alpha)` overlays.
 */
export interface BrandColorSpec {
  readonly hex: `#${string}`;
  readonly hsl: string;
  readonly rgb: string;
}

/**
 * Canonical HPDC brand colors. Each color exposes hex / hsl / rgb formats and
 * names the CSS variable it backs in `app/globals.css`.
 */
export const BRAND = {
  /**
   * Deep green — HPDC primary. The dominant brand accent throughout the app.
   * CSS variable: `--primary` (used by Tailwind class `bg-primary`).
   */
  primary: {
    hex: "#1a5c38",
    hsl: "147 56% 23%",
    rgb: "26, 92, 56",
  },

  /**
   * Gold — HPDC secondary / accent. Used for highlights, badges, the gold
   * certificate stamp, the secondary-action buttons.
   * CSS variables: `--secondary`, `--accent` (Tailwind: `bg-secondary`).
   */
  secondary: {
    hex: "#c5a028",
    hsl: "46 66% 46%",
    rgb: "197, 160, 40",
  },

  /**
   * White text on top of `primary` backgrounds. CSS var: `--primary-foreground`.
   */
  primaryForeground: {
    hex: "#ffffff",
    hsl: "0 0% 100%",
    rgb: "255, 255, 255",
  },

  /**
   * Deep-green text on top of `secondary` (gold) backgrounds — gives a
   * traditional Saudi-formal certificate look. CSS var: `--secondary-foreground`.
   */
  secondaryForeground: {
    hex: "#1a5c38",
    hsl: "147 56% 23%",
    rgb: "26, 92, 56",
  },
} as const satisfies Record<string, BrandColorSpec>;

/**
 * Canonical HPDC typography. Both fonts are loaded via `next/font/google`
 * in `app/[locale]/layout.tsx`; this constant exists so non-Tailwind contexts
 * (e.g. printable certificate generation, email templates) can reference them
 * by name without forking the value.
 */
export const BRAND_TYPOGRAPHY = {
  /**
   * Primary sans-serif. Latin + Arabic glyphs. Loaded weights: 300/400/500/600/700/800.
   * Tailwind class: `font-sans` (already wired to Cairo via the next/font setup).
   */
  primaryFont: "Cairo",

  /**
   * Arabic-optimized fallback. Loaded weights: 300/400/500/700.
   * Tailwind class: `font-arabic` (set on `<body>` when `locale === 'ar'`).
   */
  arabicFont: "Tajawal",
} as const;

/**
 * Type-safe access — `BrandColorName` is the union of all keys in `BRAND`,
 * useful when a callsite needs to accept "any HPDC color" as a string param.
 *
 * Example:
 *   function getChartSeriesColor(name: BrandColorName) {
 *     return BRAND[name].hex;
 *   }
 */
export type BrandColorName = keyof typeof BRAND;

/**
 * Type-safe access — `ColorFormat` is the union of formats each color exposes.
 *
 * Example:
 *   function tone(name: BrandColorName, format: ColorFormat) {
 *     return BRAND[name][format];
 *   }
 */
export type ColorFormat = keyof BrandColorSpec;
