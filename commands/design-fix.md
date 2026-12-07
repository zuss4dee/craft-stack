---
name: design-fix
description: Surgical polish pass fixing 15 Craft Law violations, spacing/baseline/radius defects, contrast failures, motion issues, and Playwright/axe-core findings without rewriting working architecture.
argument-hint: "[file, directory, or audit report path]"
---

# `/design-fix` — Surgical Craft & Spacing Defect Pass

Fix every visual, typographic, spacing, contrast, accessibility, and motion defect surgically — minimum blast radius, zero unnecessary refactors.

## Prerequisites

Load the `design-craft` skill, `references/15-craft-laws.md`, and `references/icon-building-system.md`. If `/tmp/craft-audit/report.json` exists from `/design-review`, read it first.

## Surgical Fix Priority Order

Work strictly in priority order and never mix unrelated refactors into the diff:

### P0 — Accessibility, Contrast & Layout Integrity
- Add missing `<label htmlFor>` / `aria-label` (icon-only buttons) / `aria-hidden="true"` (decorative icons) / `aria-describedby` + `aria-invalid` on form errors.
- Replace `<div onClick>` / `<span onClick>` with native `<button type="button">` or `<a href>`.
- Fix WCAG 2.1 AA colour contrast failures (`>= 4.5:1` text, `>= 3:1` UI/focus rings) in both light and dark themes (and check translucent surfaces against worst-case backdrops).
- Eliminate horizontal overflow (`min-w-0`, `@container`, flex wrapping, `h-dvh`).
- Ensure modal focus trap + `Escape` close + focus restoration to trigger.

### P1 — The 15 Craft Laws & Anti-Slop Pass
- **Law 1 (Sentence case):** Convert Title Case buttons, tabs, badges, menu items, dialog titles, and column headers to sentence case.
- **Law 3 (Tinted badges):** Replace solid neon or flat grey pills with 8–12% tint + 24–30% hairline border + same-hue readable ink + explicit word.
- **Law 4 (Asymmetric padding):** Ensure `px > py` on every button, badge, pill, tab, and menu item (`size-*` on icon-only squares).
- **Law 5 (`tabular-nums`):** Add `tabular-nums` + `text-right` on numeric columns, counts, currency, dates, and timers.
- **Law 6 (`items-baseline`):** Fix `items-center` on mixed-size inline text pairs to `items-baseline`.
- **Law 7 (Destructive separation):** Push destructive actions away from primary saves (`ml-auto` / danger zone) and route irreversible deletes through `AlertDialog`.
- **Law 8 & 9 (Hairlines & concentric radii):** Flatten nested cards into unboxed hairline sections; fix concentric radii (`r_inner = max(2px, r_outer - pad)`).
- **Law 10 & 11 (Colour & typography):** Strip unprompted gradients/glows, remove hover `font-weight` jumps, enforce `font-synthesis: none`, tighten heading tracking (`-0.02em`), set `text-balance` / `text-pretty`, and ensure row/card titles are the darkest text.
- **Law 12 (Optical alignment & icon craft):** Replace mismatched icon families/stroke weights with a single optical system (`16px @ 1.25px` stroke for `12–20px`, `24px @ 1.5px` for `22px+`), fix custom SVG geometry (`0°/90°/45°` rounded segments, round caps, natural proportions, `>= 3u` cuts, ink-trap breaks at acute junctions, 5-tier dot ladder), add `shrink-0`, and optically nudge asymmetric glyphs inside circles.
- **Law 13 (Five honest states):** Replace `0` on unmeasured metrics with `—`; add missing empty/error/loading states.

### P2 — Motion & Glass Hygiene
- Replace `transition: all` with explicit compositor properties (`transform`, `opacity`).
- Replace `scale(0)` with `scale(0.95)` + `opacity: 0`; replace `ease-in` entrances with `var(--ease-out)`.
- Add `:active` press feedback (`scale-[0.97]`), `transform-origin: var(--transform-origin)` on popovers, `@media (hover: hover) and (pointer: fine)` on hover motion, and `prefers-reduced-motion: reduce` opacity substitutes.
- Ensure glass fallbacks (`prefers-reduced-transparency: reduce` + `prefers-contrast: more`) sit AFTER theme blocks.

## Output & Re-Verification

1. Present a concise `| Before | After | Why |` table summarizing every surgical fix applied.
2. Re-run `tsc --noEmit` (if TypeScript) and `scripts/visual-audit.mjs` (or `/design-review`) to prove every defect is resolved with zero regressions.
