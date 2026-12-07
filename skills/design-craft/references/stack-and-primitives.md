# Tier-1 Stack, Primitives & Anti-Slop Baseline

Use this stack matrix for React 19 / Next.js 16 / Vite + Tailwind v4 interfaces. Always respect an existing repository's installed primitive system first — never mix two primitive libraries (e.g., Radix + Base UI) or two icon libraries on the same surface.

## Tier-1 Stack Matrix

| Layer | Tier-1 Choice | Role & When to Use | Guardrails |
|---|---|---|---|
| **Framework** | **React 19** (+ Next.js 16 or Vite) | Server/client composition, Actions, `useOptimistic`, `useTransition`. | Never use `useEffect` for state derivable during render. Keep SSR-critical content visible on first paint (never `initial={{ opacity: 0 }}`). |
| **Styling & Tokens** | **Tailwind v4** (`@import "tailwindcss"`, `@theme inline`) | Layout, spacing, `@container` utilities, semantic colour/type/radius/z-index tokens. | Use `cn()` (`clsx` + `tailwind-merge`). Register custom `--text-*` role tokens with `tailwind-merge` so `cn()` never drops them as colour collisions. Namespace tokens (`--app-*`) if sharing a repo with legacy CSS. |
| **Unstyled Primitives** | **Base UI (`@base-ui/react`)** | Headless accessible primitives: Dialog, AlertDialog, Popover, Menu, Select, Tabs, Tooltip, Switch, Slider, Combobox. | Preferred for new React 19 projects: zero forced styling, native `transform-origin: var(--transform-origin)`, `[data-starting-style]` / `[data-ending-style]`, `[data-instant]` tooltips, roving tabindex, and focus restoration built in. |
| **Owned Component Kit** | **shadcn/ui** | Copy-owned Tailwind v4 + `cva` component wrappers (Radix or Base UI backed). | Treat copied files as source you own — strip generic heavy cards, drop shadows, and `Title Case` labels to match `DESIGN.md`. |
| **Elevated Surface Kit** | **Glaze UI** | High-craft surface treatments, refined glass/specular borders, streaming AI UI shells, and micro-interaction recipes. | Use selectively for floating chrome, AI artifact surfaces, or expressive showcases; keep dense operational ledgers flat, opaque, and hairline-driven. |
| **Icons** | **Custom Optical Icon System** (`references/icon-building-system.md`) or single unified kit (`@neaticons/react` / Lucide tuned to optical stroke) | Two optical cuts: `16px` grid (`1.25px` stroke) for `12–20px` UI, `24px` grid (`1.5px` stroke) for `22px+`; Outline + knocked-out Filled. | Follow `references/icon-building-system.md` for all custom SVGs (`0°/90°/45°` rounded geometry, 4 optical shapes, ink traps, `>= 3u` cuts, flattened single-path font exports). Never mix two icon families or stroke weights on the same surface. Always `shrink-0`, `aria-hidden="true"` when decorative, `aria-label` on icon-only buttons. |
| **Motion** | **CSS Transitions + `motion/react`** (`motion.dev` v12+) | Pure CSS (`@starting-style`, `var(--ease-out)`) for hover/press/popovers; `motion/react` for springs, gestures, `layoutId` shared indicators, and exit choreography. | Never install `motion` just for a fade. Never animate layout props (`width`, `height`, `top`, `left`, `margin`, `padding`) on large surfaces. |
| **Toasts** | **Sonner** (`sonner`) | Non-blocking feedback toasts with Undo/View actions and ARIA live regions. | Terse 1-sentence copy; never use toasts as the sole channel for critical validation errors that belong inline next to the field. |
| **Command Palette** | **`cmdk`** | `⌘K` global search and keyboard-first command execution. | **Zero open/close animation** (100+/day keyboard action). Right-align mono keycaps (`⌘K`, `↑↓`, `↵`). Never hijack typing inside inputs/textareas. |
| **Charts & Viz** | **Recharts** (`recharts`) | Line, area, bar, and sparkline charts for operational/financial data. | Strip default `#8884d8` rainbow palettes and heavy grids; use `1px` hairline axes, `tabular-nums` ticks/tooltips, and semantic tone tokens only. |

## Tailwind v4 Token Architecture (`@theme inline`)

Define tokens once in `styles/tokens.css` (imported by `globals.css`) and delete overlapping legacy stylesheets before building:

```css
@import "tailwindcss";

:root {
  /* Surfaces — light theme */
  --surface-page: oklch(0.985 0.004 80);
  --surface-subtle: oklch(0.962 0.005 80);
  --surface-raised: oklch(1 0 0);
  --surface-floating: oklch(1 0 0);

  /* Ink ramp (4 tiers carry 90% of hierarchy) */
  --ink-1: oklch(0.18 0.008 60);
  --ink-2: oklch(0.42 0.008 60);
  --ink-3: oklch(0.56 0.006 60);
  --ink-4: oklch(0.72 0.005 60);

  /* Hairlines */
  --border-divider: oklch(0.18 0.008 60 / 0.085);
  --border-default: oklch(0.18 0.008 60 / 0.14);

  /* Single brand accent + semantic status */
  --accent: oklch(0.55 0.18 255);
  --status-ok: oklch(0.52 0.14 155);
  --status-warn: oklch(0.62 0.15 70);
  --status-danger: oklch(0.55 0.19 25);

  /* Motion tokens */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);

  /* Fixed z-index ladder (never arbitrary z-[9999]) */
  --z-base: 0;
  --z-sticky: 10;
  --z-dropdown: 20;
  --z-popover: 30;
  --z-modal: 40;
  --z-toast: 50;
}

:root[data-theme="dark"] {
  /* Dark surfaces lift by +0.04..0.05 OKLCH L; page is never #000 */
  --surface-page: oklch(0.15 0.006 60);
  --surface-subtle: oklch(0.19 0.006 60);
  --surface-raised: oklch(0.22 0.006 60);
  --surface-floating: oklch(0.26 0.006 60);

  --ink-1: oklch(0.95 0.005 80);
  --ink-2: oklch(0.74 0.006 80);
  --ink-3: oklch(0.58 0.006 80);
  --ink-4: oklch(0.42 0.006 80);

  --border-divider: oklch(1 0 0 / 0.075);
  --border-default: oklch(1 0 0 / 0.13);
}

@theme inline {
  --color-page: var(--surface-page);
  --color-subtle: var(--surface-subtle);
  --color-raised: var(--surface-raised);
  --color-floating: var(--surface-floating);
  --color-ink-1: var(--ink-1);
  --color-ink-2: var(--ink-2);
  --color-ink-3: var(--ink-3);
  --color-ink-4: var(--ink-4);
  --color-divider: var(--border-divider);
  --color-accent: var(--accent);
}
```

## Non-Negotiable Anti-Slop Baseline

1. **Use `h-dvh` / `min-h-dvh`**, never `h-screen` (prevents iOS/mobile address-bar clipping).
2. **Use `size-*`** for square elements (avatars, icon buttons, dots) instead of `w-* h-*`.
3. **Native HTML first:** `<button type="button">`, `<a href>`, `<input>`, `<table>` with `<th>` — never `<div onClick>` without full keyboard/ARIA parity.
4. **Never rebuild focus traps or popovers by hand** — reach for Base UI or Radix.
5. **Fixed z-index ladder only** (`z-10`, `z-20`, `z-30`, `z-40`, `z-50` or CSS vars); never `z-[9999]`.
6. **Zero duplicate libraries:** check `package.json` before adding packages; delete unused CSS frameworks or conflicting legacy stylesheets in `/design-spec` before coding.
7. **Always ship `font-synthesis: none`** on `:root` and verify loaded font families in live Chromium (`getComputedStyle`).
