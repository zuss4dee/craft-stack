---
name: design-review
description: Boot headless Playwright + axe-core visual audit across viewports and light/dark themes, capture full-page screenshots, inspect them directly, and produce a strict Before/After craft critique.
argument-hint: "[url, e.g. http://localhost:3000] [optional routes, e.g. /,/settings]"
---

# `/design-review` — Headless Playwright + `axe-core` Visual Audit & Self-Critique

Never sign off on UI from source code alone. Render the live surface in headless Chromium, run automated WCAG + craft checks, inspect every screenshot with your own eyes, and produce an evidence-backed critique.

## Prerequisites

Load the `design-craft` skill and read `references/playwright-visual-gate.md` and `references/15-craft-laws.md`.

## Step 1 — Run `visual-audit.mjs`

Locate the installed audit runner (`~/.craft-stack/scripts/visual-audit.mjs` or `.craft-stack/scripts/visual-audit.mjs` or `./scripts/visual-audit.mjs`) and run it against the target URL across desktop, laptop, narrow split, and mobile viewports in both light and dark themes:

```bash
AUDIT_SCRIPT="${CRAFT_STACK_AUDIT:-$HOME/.craft-stack/scripts/visual-audit.mjs}"
[ -f ".craft-stack/scripts/visual-audit.mjs" ] && AUDIT_SCRIPT=".craft-stack/scripts/visual-audit.mjs"

node "$AUDIT_SCRIPT" \
  --url "${URL:-http://localhost:3000}" \
  --routes "${ROUTES:-/}" \
  --themes light,dark \
  --viewports 1440x900,1280x800,840x900,390x844 \
  --reduced-motion \
  --out /tmp/craft-audit
```

*If the dev server is not running yet, start it or ask the user for the live URL — never guess.*

## Step 2 — Inspect `report.json` AND Every Screenshot

1. Read `/tmp/craft-audit/report.json` to inspect:
   - `axe-core` WCAG 2.1 AA violations (contrast, labels, landmarks, headings, keyboard/ARIA)
   - Horizontal overflow per viewport (`scrollWidth > clientWidth`)
   - Computed body font family & loaded `document.fonts`
   - Craft heuristic hits (unlabeled inputs, unnamed icon buttons, `transition: all`, arbitrary `z-index`, stranded `opacity: 0` elements)
   - Console errors, uncaught page errors, and failed network responses
2. **Open every PNG screenshot in `/tmp/craft-audit/` directly** (`read_file` on each PNG) and visually audit:
   - Hierarchy & above-the-fold clarity
   - Card/box count (Law 8 — eliminate nested cards & boxes around lists/stats)
   - Casing (Law 1), padding asymmetry `px > py` (Law 4), `tabular-nums` alignment (Law 5), `items-baseline` on mixed-size text (Law 6), concentric radii (Law 9), and 1:1 icon optical craft (Law 12 — right optical cut `16px @ 1.25px` vs `24px @ 1.5px`, unified stroke weight, clean `>= 3u` gaps, zero crushed/distorted SVGs)
   - Dark mode surface lift & hairline legibility vs light mode
   - Narrow split (`840px`) and mobile (`390px`) wrapping, truncation (`min-w-0`), and touch target sizing

## Step 3 — Emit Structured Craft Critique

Output your findings in two concise blocks:

1. **Gate Scorecard:** Pass/fail summary for `axe-core` (critical/serious/moderate), horizontal overflow, computed fonts, console errors, reduced-motion visibility, and visual craft score.
2. **Required Findings Table** (exact `Before | After | Why` columns, sorted by severity — quote exact selectors, files, or CSS rules):

| Severity | Location | Before | After | Why |
|---|---|---|---|---|
| Critical / High / Polish | `file:line` or selector | Current defect | Concrete code/token fix | Which Craft Law or WCAG rule it violates |

If any Critical or High defects exist, offer to run `/design-fix` immediately and re-run `/design-review` until the gate is green.
