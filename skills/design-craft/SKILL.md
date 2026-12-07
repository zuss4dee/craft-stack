---
name: design-craft
description: Top 1% UI engineering and visual craft system. Use when designing, building, auditing, or polishing web interfaces, custom SVG icon systems, product workspaces, generative AI components, motion choreography, or accessibility QA. Enforces the 15 Craft Laws, Cursor/Minor Adventures icon-building craft (two optical sizes, four optical shapes, 0°/90°/45° rounded geometry, ink traps, 3u cuts), Apple HIG fluid physics, glass/surface restraint, React 19 / Tailwind v4 tier-1 primitives, OpenUI/Glaze agent-callable components, ffmpeg 16ms frame-by-frame motion cloning, and headless Playwright + axe-core visual verification.
---

# Design Craft

A strict, production-grade design engineering standard for interfaces that feel engineered rather than generated. Distilled from Apple HIG (*Designing Fluid Interfaces*, *Details of UI Typography*), Marek Minor's *The Making of Cursor's Icons*, Emil Kowalski's motion craft, ibelick's anti-slop baseline, Mihir Modi's glass/surface/typography systems, and live browser QA gates.

## Execution Loop

1. **Anchor to `DESIGN.md` and tokens first.** Read the repository's `DESIGN.md` and token CSS files before writing a single class. Delete or quarantine conflicting legacy CSS before layering new components; never mix marketing tokens into product workspaces or invent ad-hoc hex values when semantic tokens exist.
2. **Choose tier-1 primitives & build icons with one hand.** Select components and styling from `references/stack-and-primitives.md` — React 19, Tailwind v4 (`@theme inline`), Base UI (`@base-ui/react`) or shadcn/ui, `cn()`, Sonner, `cmdk`, and Recharts. For every custom SVG icon or icon system, strictly follow `references/icon-building-system.md` (two optical grids `16px @ 1.25px` and `24px @ 1.5px`, 4 optical shapes, `0°`/`90°`/`45°` rounded technical construction, ink-trap breaks, stroke thinning, 5-tier dot ladder, `>= 3u` cuts, and automated single-command shipping).
3. **Enforce all 15 Craft Laws + surface & type discipline.** Audit every new or modified surface against `references/15-craft-laws.md`: sentence case, persistent labels, tinted badge text, asymmetric padding (`px > py`), right-aligned `tabular-nums`, `items-baseline`, separated destructive actions, unboxed content / hairlines over cards, concentric radii, semantic colour restraint, role-based type scale & optical tracking, optical alignment, five honest states, container-aware responsiveness, and physics-grounded respectful motion.
4. **Apply fluid motion & loader discipline.** Use `references/loaders-and-motion.md`: gate motion by frequency (never animate 100+/day keyboard actions), respond on `:active` (`scale(0.97)`), never `scale(0)` or `ease-in` on UI entrances, use critically damped springs (`bounce: 0`) by default and reserve bounce (`0.15–0.25`) for momentum gestures, and keep loaders honest and paused off-screen / when hidden.
5. **Clone reference motion from 16ms frames.** Never eyeball curves. Extract 60fps frames (`16.67ms/frame`) with `ffmpeg` per `references/video-motion-cloning.md` to measure start/settle frames, velocity, stagger, and spring parameters.
6. **Stream structured agent-callable UI.** When building AI/generative UI surfaces, follow `references/agent-callable-ui.md` — typed schemas, OpenUI / Glaze surface discipline, streaming skeletons with reserved geometry, and strict fallbacks.
7. **Verify live with Playwright + `axe-core`.** Never trust static code alone. Run `scripts/visual-audit.mjs` per `references/playwright-visual-gate.md` across desktop/split/mobile viewports and light/dark themes, inspect rendered screenshots, verify WCAG AA contrast, zero horizontal overflow, computed font loading, and `prefers-reduced-motion` parity.

## Quick Reference: The 15 Craft Laws

| # | Law | Non-negotiable rule |
|---|---|---|
| 1 | Sentence case | Sentence case on UI copy, buttons, tabs, badges, table headers, and headings (acronyms/proper nouns excepted). |
| 2 | Persistent labels | Visible `<label>` for inputs/selects; never rely on disappearing placeholders alone. Never block paste. |
| 3 | Tinted badge text | Status badges pair 8–12% hue tint + 24–30% hairline border + same-hue readable ink + words. |
| 4 | Asymmetric padding (`px > py`) | Horizontal padding visibly exceeds vertical padding on buttons, pills, badges, chips, tabs, and menu rows. |
| 5 | Right-aligned `tabular-nums` | Counts, currency, timestamps, and percentages use `tabular-nums` and right-align in numeric columns. |
| 6 | Baseline alignment (`items-baseline`) | Mixed-size inline text (title + meta, label + value, figure + unit) aligns on baseline; icons use `items-center`. |
| 7 | Destructive separation | Spatially separate destructive actions from saves; confirm irreversible actions in the system `AlertDialog`. |
| 8 | Hairlines over boxes | Content sits unboxed on the page; 1px hairlines and tonal steps replace nested cards. One card = one object. |
| 9 | Concentric radii | Inner radius = outer radius minus padding (`r_inner = max(2px, r_outer - pad)`). |
| 10 | Semantic colour restraint | One accent for current/primary/focus; neutrals carry 90% of hierarchy; status hues signal real state only. |
| 11 | Weight & ink over size jumps | Sizes belong to named roles; separate density via weight (400/500/600), ink steps (1–4), and em tracking (`-0.02em` headings). |
| 12 | Optical alignment & icon craft | Two optical sizes (`16px @ 1.25px` stroke for `12–20px`; `24px @ 1.5px` for `22px+`), 4 optical shapes, `0°/90°/45°` rounded technical geometry, `>= 3u` cuts, ink traps, `text-balance`/`text-pretty`, optical nudges. |
| 13 | Five honest states | Explicitly design loading, empty, error (`aria-describedby` / `role="alert"`), disabled, and read-only (`—`, never `0`). |
| 14 | Container-aware responsiveness | Drive internal layout breaks with `@container`, guard flex/grid children with `min-width: 0`, use `h-dvh`, respect `safe-area-inset`. |
| 15 | Physics-grounded, respectful motion | Gate by frequency, `:active` `scale(0.97)`, no `scale(0)` or `ease-in`, compositor-only props, `document.hidden` guards, reduced-motion/transparency/contrast parity. |

## Slash Commands (`craft-stack`)

- `/design-spec` — Lock layout, tokens, elevation ladder, and delete legacy CSS before building.
- `/design-build` — Build clean React 19 + Tailwind v4 UI enforcing the 15 Craft Laws and tier-1 primitives.
- `/design-review` — Run `scripts/visual-audit.mjs` (Playwright + `axe-core`), inspect multi-viewport screenshots, and self-critique.
- `/design-fix` — Surgical pass fixing Craft Law violations, spacing, contrast, alignment, and motion defects.
- `/gen-ui` — Build streaming, schema-validated agent-callable OpenUI / Glaze AI components.
- `/motion-clone` — Extract 16ms frames via `ffmpeg`, measure trajectories, and emit exact CSS / Motion spring code.

## Reference Files

- **`references/15-craft-laws.md`** — Full rules, surface/glass restraint, typographic system laws, DO/DON'T code patterns, and review format.
- **`references/icon-building-system.md`** — Complete Cursor / Minor Adventures icon-building craft: two optical sizes (`16px @ 1.25px` / `24px @ 1.5px`), exact 4 optical shape boxes, `0°/90°/45°` rounded technical geometry, ink-trap optical breaks, junction stroke thinning, 5-tier dot ladder, `>= 3u` cuts, 3-file Figma consistency infrastructure, zero-breakage codepoint migration, companion site, and `ship it` pipeline.
- **`references/stack-and-primitives.md`** — React 19 / Tailwind v4 / Base UI / shadcn/ui / Glaze UI / Motion / Sonner / `cmdk` / Recharts matrix and anti-slop baseline.
- **`references/loaders-and-motion.md`** — Frequency gate, custom easing curves, Apple WWDC spring physics, momentum projection, rubber-banding, honest loaders, and compositor performance rules.
- **`references/agent-callable-ui.md`** — OpenUI / Glaze streaming generative UI architecture, strict component registries, progressive geometry, and safety fallbacks.
- **`references/video-motion-cloning.md`** — `ffmpeg` 16ms (60fps) frame extraction, contact sheets, trajectory sampling, and CSS / `motion/react` curve fitting.
- **`references/playwright-visual-gate.md`** — `scripts/visual-audit.mjs` usage, multi-viewport + dark/light + `axe-core` contrast/overflow/font gates, Agentation & React Grab workflows.
