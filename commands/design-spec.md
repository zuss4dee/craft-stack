---
name: design-spec
description: Lock layout architecture, elevation ladder, typography roles, and Tailwind v4 tokens in DESIGN.md — and delete or quarantine conflicting legacy CSS before writing UI code.
argument-hint: "[surface, route, or feature to spec]"
---

# `/design-spec` — Lock Layout, Tokens & Purge Legacy CSS First

Before writing any React component or utility class, lock the visual system and strip conflicting legacy styles so new craft never fights inherited slop.

## Prerequisites

Load the `design-craft` skill and its references (`15-craft-laws.md`, `icon-building-system.md`, `stack-and-primitives.md`).

## Step 1 — Audit & Purge Conflicting Legacy CSS

1. Scan the target repository for existing stylesheets, CSS modules, Tailwind configs, and competing resets:
   - Check `globals.css`, `index.css`, `tokens.css`, `*.module.css`, `tailwind.config.*`, and `package.json`.
2. Identify dead or conflicting rules that will sabotage the new surface:
   - Competing global resets, legacy Bootstrap/MUI/Chakra overrides, arbitrary `z-index: 9999` layers, `!important` overrides, duplicate font declarations, or marketing tokens leaking into product workspaces.
3. **Delete or quarantine legacy CSS first** (remove dead stylesheets/rules, or isolate legacy routes behind a scoped namespace) before creating new tokens. Report every file deleted or cleaned up.

## Step 2 — Lock `DESIGN.md` (Single Source of Truth)

Create or update `DESIGN.md` at the project root with these concrete sections:

1. **Profile & Preset:** `product` | `editorial` | `expressive` (declare any sub-routes using a different preset).
2. **Layout Architecture:** Shell geometry (rail / sidebar / main canvas / inspector), `@container` breakpoints, fixed `z-index` ladder (`base: 0`, `sticky: 10`, `dropdown: 20`, `popover: 30`, `modal: 40`, `toast: 50`), and `h-dvh` + `safe-area-inset` rules.
3. **Colour & Surface Tokens (Light + Dark):**
   - Page canvas (never `#000` in dark mode), subtle surface, raised surface, floating surface (dark mode lifts by `+0.04–0.06` OKLCH L per level).
   - 4-tier neutral ink ramp (`ink-1` → `ink-4`), translucent hairlines (`border-divider`, `border-default`), ONE brand accent, and semantic status tones (`ok`, `warn`, `danger`, `info`).
4. **Elevation Bundle Table:** `Level | Surface | Edge | Shadow | Layer | Used On` covering `flat`, `raised`, `floating`, and `overlay` (only `overlay` carries a scrim). Explicitly declare whether translucency (`blur + saturate + defensive tint + fallbacks`) is allowed on any floating chrome.
5. **Role-Based Typography Table:** `Role | Size (rem) | Leading | Tracking (em) | Weight | Ink Tier | Icon Size`.
   - Delete unclaimed sizes. Product UI defaults to 2 weights (`400` regular, `500` strong; optional `600` headings only if justified here). Include `font-synthesis: none`, `tabular-nums`, and self-hosted `font-display: swap` + metric-matched fallback.
6. **Motion & Interaction Tokens:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out`, `--ease-drawer`, duration ladder (`< 300ms` for standard UI), spring defaults (`bounce: 0` critically damped), and 100+/day zero-animation exclusions (`⌘K`, shortcuts).
7. **Component, Icon & Primitive Contract:** Lock ONE primitive library (Base UI `@base-ui/react` or existing Radix/shadcn), `cn()`, Sonner, `cmdk`, Recharts, and ONE unified icon system following `references/icon-building-system.md` (two optical sizes: `16px @ 1.25px` stroke for `12–20px` UI and `24px @ 1.5px` for `22px+`; 4 optical shapes; `0°/90°/45°` rounded technical construction; round caps; canonical concept-to-icon mapping table so no two icons represent the same concept).

## Step 3 — Emit Clean Tailwind v4 Token File

Write or update `styles/tokens.css` (imported by `globals.css`) using Tailwind v4 `@theme inline` so every semantic token in `DESIGN.md` compiles to clean utility classes with zero ad-hoc hex values.

## Deliverable

Present a concise summary listing:
- Legacy CSS files/rules deleted or quarantined
- Path to `DESIGN.md` and token stylesheet
- Open design decisions (if any) before proceeding to `/design-build`
