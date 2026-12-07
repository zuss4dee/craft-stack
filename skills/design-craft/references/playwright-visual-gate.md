# Playwright + `axe-core` Visual Gate & Live QA Tooling

Static type checks never catch misaligned baselines, broken dark-mode contrast, clipped flex rows, missing focus rings, or silent font fallbacks. Every UI build must pass a live browser visual gate before completion.

---

## 1. Headless Visual Audit Engine (`scripts/visual-audit.mjs`)

`craft-stack` ships a zero-boilerplate Playwright + `axe-core` runner installed at `~/.craft-stack/scripts/visual-audit.mjs` (or `.craft-stack/scripts/visual-audit.mjs` for `--local` repos).

### Standard Invocation

```bash
# Audit a single route across desktop (1440), laptop (1280), split (840), mobile (390)
node ~/.craft-stack/scripts/visual-audit.mjs --url http://localhost:3000

# Audit multiple routes + both light & dark themes + custom output directory
node ~/.craft-stack/scripts/visual-audit.mjs \
  --url http://localhost:3000 \
  --routes /,/settings,/cases \
  --themes light,dark \
  --out /tmp/craft-audit
```

### CLI Flags

| Flag | Default | Purpose |
|---|---|---|
| `--url <baseUrl>` | *(required)* | Target base URL or `file://` HTML fixture |
| `--routes <csv>` | `/` | Comma-separated routes appended to `--url` |
| `--themes <csv>` | `light,dark` | Emulated `colorScheme` + `data-theme` / `.dark` toggle |
| `--viewports <csv>` | `1440x900,1280x800,840x900,390x844` | `WxH` viewport matrix |
| `--out <dir>` | `/tmp/craft-audit` | Directory for full-page PNG screenshots + `report.json` |
| `--wait-ms <ms>` | `300` | Settle time after `networkidle` before capture |
| `--reduced-motion` | `false` | Also verify `prefers-reduced-motion: reduce` visibility |
| `--strict` | `false` | Exit non-zero on moderate/minor warnings in addition to critical/serious |

### What the Gate Enforces Automatically

1. **Zero horizontal overflow:** `document.documentElement.scrollWidth <= document.documentElement.clientWidth` on every viewport (`1440`, `1280`, `840`, `390`).
2. **WCAG 2.1 AA via `axe-core`:** Injects `axe-core` and runs `wcag2a`, `wcag2aa`, `wcag21aa` (including `color-contrast`, accessible names, labels, landmarks, heading hierarchy). Any `critical` or `serious` violation fails the gate.
3. **Computed font verification:** Reports `getComputedStyle(document.body).fontFamily`, `document.fonts` loaded faces, and flags accidental fallback to unstyled `Times` / `Times New Roman`.
4. **Craft heuristic sweep:** Detects icon-only buttons missing accessible names, `<input>` elements without associated labels, `transition: all`, arbitrary `z-index >= 1000`, `h-screen` viewport pitfalls, stranded `opacity: 0` sections, overscaled `16px`-grid SVG icons rendered at `>= 22px` (should switch to `24px` optical grid), and aspect-ratio-distorted SVG icons.
5. **Console & runtime hygiene:** Captures every `console.error`, uncaught `pageerror`, and HTTP `>= 400` failed resource request.
6. **Multi-viewport screenshots:** Writes `{route}_{theme}_{WxH}.png` so the agent MUST open and visually inspect every screenshot before declaring work complete.

---

## 2. Visual Self-Critique Protocol

After running `scripts/visual-audit.mjs`, inspect the generated PNG screenshots directly (using `read_file` on each PNG) and audit:

1. **Above-the-fold composition:** Does hierarchy read in < 1 second? Is the page title the clearest anchor, or is chrome shouting over content?
2. **Box & card count (Law 8):** Count distinct bordered/shadowed boxes on screen. Are sections, lists, or KPI stats wrapped in redundant nested cards instead of sitting on the page separated by hairlines?
3. **Typography & alignment (Laws 1, 5, 6, 11):** Any Title Case leaks? Any proportional jittery numbers or left-aligned numeric columns? Any mixed-size inline text misaligned (`items-center` instead of `items-baseline`)?
4. **Padding & concentricity (Laws 4, 9):** Is `px > py` on every button, badge, and menu item? Do nested corners share a concentric radius?
5. **Dark & light theme integrity:** In dark mode, do elevated surfaces lighten cleanly above a non-`#000` canvas, and do translucent hairlines/badges remain crisp?
6. **Narrow split (`840px`) & mobile (`390px`):** Any clipped buttons, truncated labels without `min-w-0`, or overlapping toolbars?

---

## 3. Interactive Pinpointing Tools (Human + Agent Loop)

- **Agentation:** Click directly on any misaligned element, contrast issue, or spacing glitch in the live browser to feed exact DOM selector + visual bounding box annotations directly back to the coding agent.
- **React Grab:** Hold the React Grab shortcut and click any rendered element to copy its exact React component name, file path, and line number into your prompt — zero grep guesswork.
- **Keyboard traversal check:** Tab through header, navigation, primary actions, tabs, forms, and popovers. Confirm `:focus-visible` ring passes `>= 3:1` contrast, `Escape` closes overlays, and modal close restores focus to its opener.
