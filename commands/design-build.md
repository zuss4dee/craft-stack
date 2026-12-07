---
name: design-build
description: Build clean, accessible React 19 + Tailwind v4 UI components and pages strictly enforcing the 15 Craft Laws, Apple HIG physics, glass restraint, and tier-1 primitives.
argument-hint: "[component, page, or feature to build]"
---

# `/design-build` — Build Production React 19 / Tailwind v4 UI

Build the requested interface with precision engineering and zero generic AI slop.

## Prerequisites

1. Read `DESIGN.md` and the repo's token CSS (`@theme inline`) first. If neither exists, run `/design-spec` (or establish minimal locked tokens in `DESIGN.md`) before writing components.
2. Load the `design-craft` skill and consult:
   - `references/15-craft-laws.md`
   - `references/icon-building-system.md`
   - `references/stack-and-primitives.md`
   - `references/loaders-and-motion.md`

## Implementation Rules (Non-Negotiable)

1. **Tier-1 Primitives Only:**
   - Use `@base-ui/react` (or the repo's existing Radix/shadcn primitives) for dialogs, `AlertDialog`, popovers, menus, selects, tabs, tooltips, and switches. Never rebuild keyboard navigation or focus traps by hand.
   - Use native semantic HTML (`<button type="button">`, `<a href>`, `<label htmlFor>`, `<table>` / `<th>`) — never `<div onClick>`.
   - Use `cn()` (`clsx` + `tailwind-merge`) for conditional classes.
   - Follow `references/icon-building-system.md` for all icons: use ONE icon system with two optical sizes (`16px` grid / `1.25px` stroke for `12–20px` UI; `24px` grid / `1.5px` stroke for `22px+`), 4 optical shapes (`13×13` / `14×14` / `14×11` / `11×14` on 16px), `0°/90°/45°` rounded technical geometry, round caps, `>= 3u` cuts, ink-trap breaks, natural proportions, `shrink-0`, `aria-hidden="true"` when decorative, and `aria-label` on icon-only buttons.
2. **Unboxed Layout & Elevation Discipline (Law 8 & 9):**
   - Place sections, lists, tables, and metrics directly on `bg-page` separated by `1px` `border-divider` hairlines and intentional spacing.
   - Reserve cards for ONE distinct object; never nest cards inside cards.
   - Enforce concentric radii (`r_inner = max(2px, r_outer - pad)`).
   - Apply glass (`blur + saturate(1.4–1.8) + defensive tint + hairline + layered shadow + fallbacks`) ONLY on floating chrome/art — never on grid cards, rows, or reading copy.
3. **Typography, Alignment & Copy (Laws 1, 2, 3, 4, 5, 6, 11, 12):**
   - Sentence case everywhere (no Title Case buttons, tabs, or table headers).
   - Persistent visible `<label>` on every input/select; `text-base sm:text-sm` on touch inputs; never block paste.
   - Asymmetric padding (`px > py`) on every text-bearing interactive element; `size-*` for squares.
   - Right-aligned `tabular-nums` on every count, currency figure, duration, percentage, and timestamp.
   - `items-baseline` on mixed-size inline text; `items-center` for icons/avatars/dots paired with text.
   - `text-balance` on headings, `text-pretty` on paragraphs.
4. **Five Honest States & Destructive Safety (Laws 7 & 13):**
   - Explicitly implement Loading (geometry-matched skeleton, zero CLS), Empty (1 sentence + at most 1 CTA), Error (inline `role="alert"` + `aria-describedby` + recovery action), Disabled (attenuated + reason), and Read-only/unmeasured (`—`, never `0`).
   - Spatially separate destructive actions from saves (`ml-auto` / danger zone) and confirm irreversible deletes in the system `AlertDialog`.
5. **Fluid, Respectful Motion (Law 15):**
   - Zero animation on 100+/day keyboard actions (`⌘K`, shortcuts).
   - Instant `:active` tactile press (`scale-[0.97]` at `100–160ms`).
   - Never `scale(0)` or `ease-in` on UI entrances; anchor popovers with `transform-origin: var(--transform-origin)`.
   - Compositor properties (`transform`, `opacity`) only; explicit transition properties (never `transition: all`).
   - Gate hover motion with `@media (hover: hover) and (pointer: fine)` and ship `prefers-reduced-motion: reduce` opacity substitutes.
6. **Container-Aware Responsiveness (Law 14):**
   - Use `@container` queries for internal grids/strips, `min-w-0` on every flex/grid child, `h-dvh` instead of `h-screen`, `safe-area-inset` padding on fixed bars, and the locked `z-index` scale.

## Verification Handoff

After compiling cleanly (`tsc --noEmit` / build check), run `/design-review` against the running dev server to visually inspect rendered screenshots and `axe-core` contrast/accessibility results before declaring the build done.
