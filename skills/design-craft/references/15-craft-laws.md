# The 15 Craft Laws (+ Surface, Glass & Typography Discipline)

Every UI component, page, and PR diff is audited against these 15 laws. When reporting findings in a code review, output a markdown table with `| Before | After | Why |` columns so every issue maps to an exact fix.

---

## 1. Sentence case everywhere

Use sentence case for headings, navigation links, buttons, tabs, badges, menu items, table headers, dialog titles, toasts, and empty states.

- **Do:** `Match to existing case`, `Create new case`, `Active cases`, `Sign out everywhere`, `Data residency`
- **Don't:** `Match To Existing Case`, `Create New Case`, `Active Cases`, `Sign Out Everywhere`, or uppercase eyebrows stamped over every section in product UI.
- **Exceptions:** Proper nouns (`Apple`, `Stripe`, `Microsoft 365`), acronyms (`UK/EU`, `PDF`, `KPI`, `API`), and expressive-preset eyebrows explicitly declared in `DESIGN.md` with positive em tracking (`+0.06em` to `+0.1em`).

## 2. Persistent labels over placeholder-only inputs

Never use `placeholder` as the sole label of a form field or filter control — the instant a user types, the field's meaning vanishes.

- **Do:** Pair every `<input>`, `<select>`, and `<textarea>` with a visible `<label htmlFor="...">` or an always-visible context header. Link errors via `aria-describedby` + `aria-invalid="true"`. Keep touch-width inputs at `>= 16px` (`text-base sm:text-sm`) so iOS Safari never auto-zooms on focus (never disable zoom via `maximum-scale=1`). Never block paste in inputs or textareas.
- **Don't:** Bare `<input placeholder="Email address" />` with no label, or `onPaste={(e) => e.preventDefault()}`.

## 3. Tinted badge and status pill text

Badges and status pills must communicate status clearly in both dark and light themes without visual noise.

- **Do:** Pair a low-opacity tinted surface (`8–12%` opacity), a matching subtle hairline border (`24–30%` opacity), and same-hue readable foreground ink that passes WCAG AA (`>= 4.5:1`). Always include a word alongside any colour dot or tint (WCAG 1.4.1).
- **Don't:** Solid neon pills with low-contrast white text, flat grey text on a coloured tint, or bare coloured dots with no text/accessible name.

## 4. Asymmetric padding (`px > py`)

Horizontal padding must visibly exceed vertical padding on every text-bearing interactive element: buttons, pills, badges, filter chips, menu options, tabs, and tags.

- **Do:** `py-1.5 px-3` (`6px 12px`), `py-1 px-2.5` (`4px 10px`), `py-0.5 px-2` (`2px 8px`), or fixed-height single-line controls (`h-8 px-3 leading-none`).
- **Don't:** Equal padding (`p-2`, `6px 6px`) or `py >= px` on text buttons, badges, or menu rows. Square (`1:1`, using Tailwind `size-*`) dimensions are reserved exclusively for icon-only buttons, avatars, and checkboxes.

## 5. Right-aligned `tabular-nums` for figures

Numbers that users scan, compare, sum, or watch update live must never jitter or misalign.

- **Do:** Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to every currency amount, count, percentage, elapsed timer, date, and timestamp (confirm the font family ships `tnum`). Right-align numeric table columns (`text-right`), right-align trailing counts/timestamps in list rows, and right-align values in key-value pairs. Use slashed zero (`slashed-zero`) on IDs and reference codes.
- **Don't:** Proportional numerals in KPI strips, timers, or registers; left-aligned currency columns.

## 6. Baseline alignment (`items-baseline`) for mixed-size inline text

When two text elements of different font sizes or weights share a horizontal line (title + mono ref, KPI label + count, figure + unit, name + subtitle), align them on their typographic baseline.

- **Do:** `items-baseline` on mixed-size text rows, key-value cells, and figure + unit pairs. Reserve `items-center` for icons, avatars, checkboxes, and status dots paired with text.
- **Don't:** `items-center` on mixed-size text rows where baselines float visibly out of step.

## 7. Destructive actions separated from saves

Destructive actions (`Delete`, `Remove`, `Archive all`, `Sign out everywhere`, `Discard`) must never sit flush beside primary or save actions with matching visual weight.

- **Do:** Separate destructive controls spatially (`ml-auto` / `justify-between`, or a dedicated danger zone beneath a 1px hairline). Confirm genuinely irreversible actions using the system's `AlertDialog` (same surface/edge/shadow/scrim as every dialog — danger lives on the confirm button only, not a custom red modal). Use undo toasts for reversible actions; overusing confirmation dialogs trains users to click through blindly.
- **Don't:** `<Button variant="primary">Save</Button><Button variant="destructive">Delete</Button>` side-by-side with an `8px` gap.

## 8. Hairlines, tonal layering, and glass restraint over heavy cards

Content sits on the page unboxed; a card is reserved for ONE distinct object the user acts on or takes in whole, and a card NEVER holds another card.

### Four-Level Elevation Bundle
Every surface sits on one named level and takes its surface, edge, shadow, and `z-*` layer together:
1. **`elevation.flat`** — In flow. Separated by space, tonal surface step, or `1px` hairlines (`border-divider`). Never a faint shadow posing as a border.
2. **`elevation.raised`** — Sticky header, docked rail, or lifted draggable item. Opaque surface + hairline edge + light contact/ambient shadow.
3. **`elevation.floating`** — Summoned popovers, menus, tooltips, command palettes. No scrim. Hairline edge + layered single-light shadow (inset top catch-light + `1px` contact + two tucked negative-spread ambient layers, extracted into one reusable class per level).
4. **`elevation.overlay`** — Modal dialogs and blocking sheets. Always paired with a dimming scrim (`overlay` ONLY gets a scrim — menus never do), traps focus, and restores focus to its opener on close.

### Dark Theme Lift
- Lift dark surfaces by **lightening** them (`+0.04` to `+0.06` OKLCH lightness per level); never use pure `#000000` as the page canvas.
- Dark shadows are separate recipes: drop layers ~10× stronger (`30–60%` opacity vs `2–6%` light), inset specular highlight ~6× weaker (`0.1` vs `0.6`).
- Every surface above `flat` carries an explicit edge (`0.5px`–`1px` translucent hairline, with `1px solid transparent` fallback for `forced-colors` and a crisp `1px` border under `prefers-contrast: more`).

### Glass / Translucency Restraint
Translucency is earned ONLY when content continues underneath and seeing it helps (floating chrome/nav, sheets, or still art) — NEVER on page sections, grid cards, list rows, reading copy, flat backdrops, or over video.
- Real glass requires all four: `backdrop-filter: blur(...) saturate(...)` (never muddy grey blur without `saturate(1.4–1.8)`), a legibility-carrying tint, a translucent hairline edge, and a layered shadow (optionally `corner-shape: superellipse(1.5)` as progressive enhancement).
- **Blur scales with backdrop uncertainty:** `8px / saturate(1.4) / 35–55%` (soften over known art), `20px / saturate(1.8) / 72%` (chrome over scrolling content), `24px / saturate(1.8) / 95–97%` (defensive floating panel over anything, including other glass).
- **Separate animating wrapper from blurred surface:** an ancestor `transform`, `filter`, or `will-change` breaks `backdrop-filter` in its subtree.
- **Glass over glass needs a tier gap:** never stack two `72%` blurs; upper layer must be defensive (`95–97%`) or opaque.
- **Check contrast against the worst backdrop** (lightest AND darkest) — never measure a `72%` tint as if opaque; keep reading copy off translucent surfaces.
- **Fallback order (must come AFTER theme blocks):**
  1. Opaque solid baseline background
  2. `@supports (backdrop-filter: blur(1px))` glass enhancement (let Tailwind v4 / Lightning CSS emit `-webkit-backdrop-filter` automatically; do not hand-write a trailing prefixed duplicate)
  3. `@media (prefers-reduced-transparency: reduce)` — BOTH opaque background AND `backdrop-filter: none`
  4. `@media (prefers-contrast: more)` — explicit high-contrast border

## 9. Concentric nested radii

Nested rounded elements share a concentric centre so corners feel precision-machined rather than pinched.

- **Do:** `r_inner = max(2px, r_outer - padding)`. Example: `12px` popover (`rounded-xl`) with `4px` padding (`p-1`) → `8px` menu item (`rounded-lg`).
- **Don't:** `rounded-xl` inside `rounded-xl` with `p-2`, or sharp `0px` children clipping a rounded shell.

## 10. Semantic colour restraint

Colour is an instrument, not wallpaper.

- **Do:** Reserve ONE brand accent per view for active/current/primary/focus states. Let warm or cool neutral ink tiers (`Ink 1` primary → `Ink 2` body/meta → `Ink 3` quiet label → `Ink 4` hairline/placeholder) carry 90% of hierarchy. Use status hues exclusively for real state, always paired with text or an icon.
- **Don't:** Rainbow category tags, unprompted purple/multicolor gradients, decorative glow effects as primary affordances, or reusing the brand accent for static chrome.

## 11. Role-based typography: weight, ink & optical tracking over size jumps

Sizes exist because a named role needs them — not because a modular ratio generated them. Delete unclaimed sizes.

- **Hierarchy & pairs:** Nothing inside a section (lead, stat, pull quote) may outrank its owning heading. In any card or list row, the title is the darkest text in it.
- **Shared-size separation:** When two roles share a size, separate them on weight, ink tier, leading, or a hairline — each role owns a distinct signal.
- **Weights have one job:** Product UI runs 2 weights (`400` regular, `500` strong; optional `600` headings only if recorded in `DESIGN.md`). Never change `font-weight` on hover (causes width shift/jitter). Set `font-synthesis: none` so missing italics/bolds are never smeared.
- **Leading follows the job:** Display/headings tight (`1.05–1.3`), reading prose open (`1.45–1.65`), fixed-height single-line UI exact (`1.0` / `leading-none`).
- **Size-specific tracking in `em` only:** Tighten headings (`-0.02em`; display `-0.03em` to `-0.04em`), leave body at `0`, slightly positive on tiny micro-labels. Never use `px` letter-spacing. Enable `font-optical-sizing: auto`.
- **Zero layout shift on font load:** Self-host fonts with `font-display: swap` and metric-matched fallbacks; size text in `rem` (never pure `vw` which breaks WCAG 1.4.4 zoom).

## 12. Optical alignment and icon craft (Cursor / Minor Adventures Standard)

Icons are engineered utilitarian diagrams from one hand — never bubbly toys or mismatched downloads. See `references/icon-building-system.md` for full construction geometry, optical adjustments, and shipping infrastructure.

- **Two optical sizes, not one stretched glyph:** Draw/use a `16 × 16` grid with **`1.25px` stroke** for `12–20px` UI controls, and switch to a `24 × 24` grid with **`1.5px` stroke** at `22px+` (never scale a 16px stroke up to 32px where it bloats to `2.5px`).
- **Four calibrated optical shapes:** `16px` grid → Square `13×13`, Circle `14×14`, Horizontal `14×11`, Vertical `11×14` (`24px` grid → `19×19`, `21×21`, `21×17`, `17×21`). Keep natural proportions ("tall things stay tall" — never inflate narrow objects into squares).
- **Unified technical construction:** Build from `0°`, `90°`, and `45°` straight segments with calibrated corner rounding and round stroke caps (`stroke-linecap="round"`), closed shapes over open gaps, flat slashes (`135°` top-left → bottom-right) with zero fake shadows, positive diagonals & secondary badges oriented bottom-left → top-right (`45°`), and generous monospace-inspired line extensions.
- **Micro-optical corrections:** Cut subtle **optical breaks (ink traps)** at tight/acute stroke junctions; **thin strokes (~7–12%)** where 3+ lines converge; follow the **5-tier dot size ladder** (`1.5px` detail, `1.75px` chrome, `2.0px` punctuation/data, `2.5px` ellipsis/structural, `4.0px` notification badge); enforce **`>= 3` grid units** minimum centerline clearance ("Cuts") between overlapping shapes on a 16px grid.
- **Implementation hygiene:** One icon family and unified stroke voice per surface; match icon size to adjacent text (`4–6px` gap), always add `shrink-0` (`flex-none`) and `aria-hidden="true"` on decorative icons, add `aria-label` on icon-only buttons, optically nudge asymmetric glyphs (`Play`, `Send`, triangles) by `0.5–1px` inside circles, and apply `text-balance` on headings / `text-pretty` on paragraphs.
- **Don't:** Mix two icon families or mismatched strokes (`2px` bold beside `1.25px` thin), leave `< 3u` overlapping gaps that blur at 16px, force tall/wide objects into squares, or let flex layouts crush icons.

## 13. Five honest states

Every async or interactive surface explicitly implements all five states:

1. **Loading:** Structural skeletons matching final geometry (`aspect-ratio` / reserved dimensions to prevent CLS) or honest elapsed indicators — never blank flashes or fake progress bars.
2. **Empty:** One plain-English explanation + at most one clear next action.
3. **Error:** Specific, human-readable message rendered next to where the action happened (`role="alert"`, linked via `aria-describedby`) with a concrete recovery step. Never rely on toasts alone for critical form errors.
4. **Disabled:** Clearly attenuated (`opacity-45`, `cursor-not-allowed`) without relying on colour alone, plus a hint explaining why when blocked by a rule.
5. **Read-only / unmeasured:** Visually distinct, fail closed while permissions load, and render unmeasured figures as `—` (en dash), never `0`.

## 14. Container-aware responsiveness & layout stability

Split panes, collapsible sidebars, and docked drawers resize regions independently of the browser viewport.

- **Do:** Use `@container` queries (`@container`, `@sm:`, `@md:`) for internal grids and metric strips. Guard every flex/grid child holding truncatable or wrapping text with `min-w-0`. Use `h-dvh` / `min-h-dvh` instead of `h-screen`. Respect `env(safe-area-inset-*)` on fixed toolbars/sheets. Use a fixed `z-index` token ladder (never arbitrary `z-[9999]`). Keep zero horizontal page overflow across `1440px`, `1280px`, `840px`, and `390px`.
- **Don't:** Fixed pixel widths that clip narrow panes, `h-screen` breaking mobile browser chrome, or unreserved async slots causing content jumps.

## 15. Physics-grounded, respectful motion

Motion makes a state change legible and never delays a repeat operator. See `references/loaders-and-motion.md` for exact curves and spring tables.

- **Frequency gate:** Never animate 100+/day keyboard-initiated actions (command palette toggle, quick switcher).
- **Direct response:** Instant press feedback on `:active` (`scale(0.97)` at `100–160ms`). Never animate from `scale(0)` (start at `0.92–0.97` + `opacity: 0`). Never use `ease-in` on UI entrances.
- **Origin & interruptibility:** Anchor popovers to their trigger (`transform-origin: var(--transform-origin)`); keep modals centered. Prefer CSS transitions (`@starting-style`) or Motion springs over uninterruptible `@keyframes`.
- **Compositor & guards:** Animate `transform` and `opacity` only (list properties explicitly; never `transition: all`). Gate hover motion with `@media (hover: hover) and (pointer: fine)`. Pause rAF / looping animations when off-screen (`IntersectionObserver`) or when `document.hidden` is true.
- **Accessibility parity:** `prefers-reduced-motion: reduce` takes a deliberate substitute (gentle opacity crossfade, zero slide/overshoot/parallax — never a broken global off switch that hides visibility). Motion never owns whether content stays visible (no stuck `opacity: 0`).
