# Icon Building System (Cursor / Minor Adventures Craft Standard)

Distilled end-to-end from Marek Minor's (*Minor Adventures*) year-long design and engineering of **Cursor's 600+ icon system** ([The Making of Cursor's Icons](https://www.minoradventures.co/blog/the-making-of-cursors-icons)). Apply this standard whenever designing custom SVG icons, auditing or replacing an icon library, defining icon specs in `DESIGN.md`, or shipping an icon font / SVG pipeline.

> **Guiding philosophy ("The work of one hand"):** Icons are small utilitarian diagrams that do their job and step back — never decorative, bubbly, or trying to look clever. Like a great typeface, nobody consciously points at them, yet everywhere across the product you *feel* they came from one hand.

---

## 1. Two Optical Sizes & Stroke Weight Calibration

Never stretch one single icon drawing across every size from `12px` to `48px`. Just like Text vs Display optical cuts in typography, build and deploy **two optical sizes** on separate grids:

| Optical Size | Grid (`viewBox`) | Stroke Weight | Render Range | Purpose & Detail Level |
|---|---|---|---|---|
| **Small / UI (Primary)** | `16 × 16` | **`1.25px`** | `12px – 20px` | Primary dense UI size. Simplified geometry that stays legible down to `12px` and sits in exact optical balance beside `13px–16px` UI text. |
| **Large / Feature** | `24 × 24` | **`1.5px`** | `22px+` | Takes over at `22px` and above. Prevents `1.25px` from scaling to an overly heavy `2.5px` at `32px`, and adds crisp secondary detail where space allows. |

### Why `1.25px` Stroke Weight (and Why It Breaks Pixel-Snapping Dogma)
- At `16px`, **`1px` reads too thin** beside UI text and fails to hold its own; **`1.5px` reads too heavy** and clogs dense UI; **`1.25px`** matches `14px–16px` UI typography cleanly.
- A `1.25px` stroke intentionally does **not** snap to an integer pixel grid. Because UI icons render dynamically at `12px`, `14px`, `16px`, and `20px` on modern high-DPI displays, there is no single pixel grid to snap to anyway. **Treat icons as scalable symbols / typeface glyphs**, not fixed-size bitmaps.

### Two Styles (Outline + Knocked-Out Filled)
- **Outline:** Drawn from uniform strokes (`1.25px` on `16px` grid; `1.5px` on `24px` grid) with **round caps** (`stroke-linecap="round"`).
- **Filled:** Built from solid silhouette shapes with **interior details cleanly knocked out** (subtracted from the fill). Only create Filled variants for icons the product actually needs (e.g., active nav states, toggled bookmarks/locks/stars).

---

## 2. The Four Optical Shapes (Exact Keyline Dimensions)

Different geometric silhouettes have different visual area at identical bounding boxes — a circle drawn at the same width as a square always looks smaller. Build every icon against four calibrated optical envelopes (with diagonal X construction guides):

| Optical Shape | `16 × 16` Grid Box | `24 × 24` Grid Box | Optical Rule |
|---|---|---|---|
| **Square** | **`13 × 13`** (`1.5px` margin) | **`19 × 19`** (`2.5px` margin) | Baseline visual mass for boxy objects (files, windows, checkboxes, badges). |
| **Circle** | **`14 × 14`** (`1px` margin) | **`21 × 21`** (`1.5px` margin) | **`+1px` (16px) / `+2px` (24px) optical overshoot** so curved shapes match squares in perceived size. |
| **Horizontal** | **`14 × 11`** | **`21 × 17`** | Wide objects (banknotes, monitors, keyboards, horizontal containers). |
| **Vertical** | **`11 × 14`** | **`17 × 21`** | Tall objects (bookmarks, pins, lightbulbs, pencils, hourglasses, bottles). |

- **Diagonal shapes** sit awkwardly across all four boxes: pick the closest envelope (usually **Circle**) and balance visually by eye.

---

## 3. Construction Grammar ("Diagrams With a Friendly Finish")

This unified construction logic is what makes hundreds of icons look engineered by a single hand:

1. **Straight segments first (`0°`, `90°`, `45°`), then calibrated corner rounding:**
   - Start almost every icon — even organic subjects like clouds, flames, leaves, closed eyes, burgers, and bells — as **straight polygonal segments** running horizontally, vertically, or at `45°` (use other angles only when the concept requires them).
   - Round corners just enough to follow the concept: **not harsh/cold geometric, not bubbly/inflated**. Freeform bezier curves or pure raw circles should be rare.
2. **Round stroke caps everywhere:**
   - Use `stroke-linecap="round"` and `stroke-linejoin="round"` so technical precision never feels harsh or sterile. (Don't mix sharp caps with rounded outer curves unless a deliberate brand system demands it.)
3. **Closed shapes over stylistic open gaps:**
   - Close silhouettes cleanly instead of breaking strokes open purely to fake depth or overlap. Closed geometry reads cleaner and holds up far better at `12px–16px`.
4. **Flat slashes, zero fake shadows:**
   - Cancellation slashes cut straight through the icon with clean geometry — never add an artificial white halo/shadow trying to fake 3D layering.
5. **Monospace-inspired extended lines:**
   - Borrowing from monospace typography's extended stems and horizontal reach, extend structural lines (trays, stands, underlines, shackles, brackets) generously rather than drawing timid, cramped stubs.
6. **Natural proportions ("Tall things stay tall"):**
   - Never inflate narrow or wide real-world objects (pencils, rulers, keys, pins, bookmarks, banknotes) to fill a square box. Forced squaring is the #1 cause of the generic "toy" icon look.
7. **Directional harmony ("Follow the pointer"):**
   - **Positive / active diagonals** (arrows, paper planes, pens, sparkles, compose, rockets) run **bottom-left → top-right (`45°`)**.
   - **Compound compositions / modifiers:** When a secondary object or badge accompanies a primary symbol, place the smaller modifier at the **top-right**.
   - **Cancellation slashes** run counter-directionally **top-left → bottom-right (`135°`)** so the negation visibly cuts across the system's positive flow.
8. **Master recurring primitives (155+ tracked elements):**
   - If a folder, file, flask, flag, eye, arrow, chevron, lock, magnifying glass, bracket, badge, or notch appears in 10 icons, copy the exact same master geometry every time — never redraw it from memory.

---

## 4. Micro-Optical Adjustments (Type-Design Craft)

Standard icon sets skip these corrections because they are subtle at `16px`. Do them anyway — interfaces zoom, `24px` icons reveal every joint, and optical correctness compounds below conscious notice just like ink traps in a 10pt text face:

### A. Optical Breaks (Ink Traps at Tight Junctions)
Where two or more strokes converge at an acute angle (e.g., `@`, paperplane tip, flame interior, globe meridians, git-merge fork, curly brackets, strikethrough), ink piles up and clogs the corner visually.
- **Fix:** Cut a subtle **optical notch (ink trap)** back into the acute interior corner so light enters the junction and the tip stays razor-sharp at small sizes.

### B. Stroke Thinning at Dense Convergences
Where 3+ lines meet at a single central point (e.g., 5-arm asterisk, transparent cube nexus, sparkles, radio tower, slashed flask, geometric logo marks), uniform stroke weight creates a heavy dark blot at the hub.
- **Fix:** Gently **taper/thin the strokes by ~7–12% as they enter the junction** (keeping full `1.25px` / `1.5px` weight at the outer tips) so perceived visual weight remains even across the entire icon.

### C. Five-Tier Dot Size Ladder (Calibrated by Role)
A dot inside a tiny character, a punctuation dot, an ellipsis dot, and a notification badge all require distinct diameters to read optically equal in context (on a `16px` grid):

| Dot Diameter | Role & Examples |
|---|---|
| **`1.5px`** | Tiny interior/anatomical details (animal/mascot eyes, miniature inline doc dots). |
| **`1.75px`** | Compact UI chrome dots (window traffic-light dots, server LEDs, `?` inside a shield/gear). |
| **`2.0px`** | Standalone / punctuation / data dots (`i` and `?` dots, atom nucleus, scatter points, speaker/cookie dots). |
| **`2.5px`** | Functional / structural dots (`...` ellipsis/"more", bullet list dots, target & dashed-circle centers). |
| **`4.0px`** | Unread / notification / status badge dots (bell badge, chat badge, braces/compass notification dot). |

### D. Minimum Gap / "Cuts" Rule (`>= 3` Grid Units)
When one shape overlaps or cuts into another (folder + checkmark, upload arrow + tray, stacked squares, clock + arrow, frame + magnifying glass, flask neck):
- **Minimum centerline-to-centerline clearance: `>= 3` grid units** on a `16px` grid (typically `3.0`, `3.5`, up to `4.6` units — leaving `>= 1.75px` clear open air between `1.25px` stroke edges).
- At `<= 2.5` grid units, adjacent shapes bleed together into a blurry smudge at `12px–16px`.

### E. Sub-Pixel Iteration & 1:1 Hardware Verification
- Compare tight variations differing by as little as **`0.25px`** — even subtle shifts change balance at `12px–16px`. Complex/high-frequency icons (e.g., hamburger menu, AI agent metaphors) warrant dozens to 100+ rapid explorations to discover the "attractor" (the single unmistakable core shape).
- **Leave the zoomed canvas:** Always inspect icons at **true 1:1 absolute size (`16px = 16px`, zero zoom)** on a real display/phone alongside real UI copy before finalizing.

---

## 5. Consistency Infrastructure (3-File Design System)

Drawing individual icons is only half the work; preventing drift across hundreds of icons requires explicit structure rather than memory:

1. **File 1 — Explorations:** Private iteration workspace organized into labeled rows by concept (holding tens to hundreds of attempts per concept).
2. **File 2 — Overviews (Consistency Lookup Table):** Every visual and semantic pattern lined up side-by-side for systematic auditing:
   - Optical shapes grouping (`Square`, `Circle`, `Horizontal`, `Vertical`)
   - Cuts & gaps audit (`>= 3` grid units everywhere)
   - Modifiers (`+`, `-`, `x`, slash, badge dot — identical size & top-right placement)
   - Hinting reductions (when complex details reduce to a single stroke, reduce identically)
   - Solid / Filled conventions (consistent knockout treatment)
   - Dots & notches (strict adherence to the 5-tier dot ladder & consistent notch depth)
   - Perspective & diagonals (unified `45°` positive / `135°` slash angles)
   - Master Objects library (all recurring real-world objects: folders, files, locks, arrows, clouds, brackets, clocks, flasks, shields, devices, git glyphs, media controls, etc.)
3. **File 3 — Icons (Production Component Library):** Final canonical components, each exposing exactly two properties:
   - `Filled`: `false | true`
   - `Size`: `16px | 24px`

---

## 6. Zero-Breakage Migration, Companion Site & `ship it` Pipeline

An icon system that is painful to update will drift and decay. Package source, compiled artifacts, documentation, and automation in **one single repository**:

### Codepoint-Safe Migration (Replacing a Legacy Icon Font)
- Ship optical sizes as separate families (e.g., `Icons 16` and `Icons 24` across Outline + Filled = 4 compiled fonts).
- Preserve every legacy Unicode codepoint 1:1 so swapping the font updates the entire product without breaking references.
- Track migration in a 4-state dashboard (`To Be Processed`, `Processed`, `Removed`, `Coupled`) that validates missing SVGs, blocks duplicate codepoints, and provides 1-click before/after visual diffs. Retire obsolete icons deliberately rather than silently dropping them.

### Living Companion Site
- **Hover-first grid:** Hovering any icon immediately shows enlarged preview, codepoint, and 1-click copy SVG / download / copy symbol actions.
- **Detail view:** Live scale slider (`12px–64px`) to inspect legibility across sizes, tags, and latest font downloads.
- **Synonym-rich tag search:** Tag icons by intent and synonyms (e.g., searching `"search"` surfaces `magnifying-glass`), so builders discover existing coverage before drawing duplicates.
- **Canonical Concepts Table:** Pin every domain concept (`"What's the icon for [X]?"`) to **exactly one** icon so the product never drifts into two competing icons for the same idea.
- **File Types & Contributor Docs:** Separate file-format mapping (extensions, sample filenames, palette) + a written guide for adding new icons.

### Single-Command Release Pipeline (`ship it`)
Never run manual multi-step icon releases — one missed step desyncs fonts, CSS, and docs. Automate the full chain from master Figma file to production:

1. Draw in master library (start with `16px Outline`, add `24px` / `Filled` as needed).
2. **Outline all strokes and flatten every boolean operation into single clean paths** (icon font compilers fail on live strokes and boolean groups).
3. Publish library & bulk-export SVGs from dedicated export boards into repo source folders (`svg/16/outline/`, `svg/16/filled/`, `svg/24/outline/`, `svg/24/filled/`).
4. Run a single automated release command (`ship it`) that:
   - Registers new SVGs & assigns stable Unicode codepoints (never mutating existing ones)
   - Compiles all 4 optical/style fonts in required webfont formats (`woff2`, `ttf`, etc.)
   - Merges stylesheets into one canonical CSS output
   - Rewrites internal font family metadata so family names are exact
   - Regenerates companion site data (icons, codepoints, tags) & rebuilds the site
   - Validates documentation icon counts match actual compiled counts
   - Commits and pushes cleanly

---

## 7. Implementation Checklist (React / SVG / Tailwind v4)

When authoring or integrating icons in code:
- [ ] **Right optical cut for rendered size:** Use `16px` grid (`1.25px` stroke) icons for `12px–20px` UI controls; switch to `24px` grid (`1.5px` stroke) icons at `22px+`.
- [ ] **One family, one stroke voice:** Never mix two icon libraries or mismatched stroke weights (`2px` bold beside `1.25px` thin) on the same surface.
- [ ] **Clean SVG attributes:** Explicit `viewBox="0 0 16 16"` or `"0 0 24 24"`, `width`/`height` matching optical size, `stroke-linecap="round"`, `stroke-linejoin="round"` (or flattened `fill="currentColor"` paths), `shrink-0` (`flex: none`).
- [ ] **Optical sizing & alignment beside text:** Match icon size to adjacent label (`14–16px` icon beside `13–16px` text, `4–6px` gap), align with `items-center`, and optically nudge asymmetric glyphs (`Play`, `Send`, chevrons) by `0.5px–1px` inside circular/square containers.
- [ ] **Accessibility:** `aria-hidden="true"` on every decorative icon; explicit `aria-label` on every icon-only button.
- [ ] **1:1 visual QA:** Verify rendered icons in `/design-review` (`visual-audit.mjs`) at true `1:1` scale in both light and dark themes — check contrast (`>= 3:1` for UI icons), zero distorted aspect ratios, and zero clogged junctions.
