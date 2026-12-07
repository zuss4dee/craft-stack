# Loaders, Spring Physics & Fluid Motion

Distilled from Apple WWDC *Designing Fluid Interfaces*, Emil Kowalski's motion engineering philosophy, ibelick's compositor performance rules, and Mihir Modi's interface motion laws.

> **Core rule:** Motion makes a state change legible. If removing an animation leaves the user no less clear about what happened, delete it.

---

## 1. The Frequency Gate (Run First)

Before writing a single line of animation code, classify interaction frequency:

| Frequency | Examples | Decision |
|---|---|---|
| **100+ times/day** | Keyboard shortcuts, `⌘K` command palette, quick switcher, table row selection | **No animation. Ever.** (Raycast opens/closes in `0ms`.) |
| **Tens of times/day** | Hover states, tab switches, toolbar tooltips (after 1st) | Near-imperceptible (`80–140ms`) or instant. |
| **Occasional** | Modals, drawers, sheets, popovers, toasts | Standard brisk animation (`130–250ms`; sheets/toasts up to `400ms`). |
| **Rare / first-time** | Onboarding, commit confirmation, empty-to-first-item | Delight budget lives here (once per session, blocks nothing). |

**Every animation must name one valid purpose:** Feedback, Spatial consistency, State indication, Preventing a jarring jump, or Explanation (marketing/onboarding only).

---

## 2. Easing Curves & Duration Ladder

**Never use `ease-in` on UI entrances.** It starts slow during the exact milliseconds the user is watching most closely. Built-in CSS `ease-out` is too weak; use strong custom curves:

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* UI entrances, popovers, press release */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* On-screen morphs & shared layout travel */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like sheets & drawers */
}
```

| Interaction | Implementation | Target Duration | Curve / Spring |
|---|---|---|---|
| Button press (`:active`) | CSS `transition: transform` | `100–160ms` | `var(--ease-out)` (`scale(0.97)`) |
| Hover / colour / border | CSS `transition` (explicit props) | `120–150ms` | `ease` (colour never overshoots) |
| Tooltip / small popover | CSS `@starting-style` | `125–180ms` | `var(--ease-out)`, `scale(0.95) -> 1`, origin-aware |
| Dropdown / select | CSS `@starting-style` | `150–220ms` | `var(--ease-out)` |
| Popover / menu exit | CSS transition | `100–130ms` | Flat, faster than open (~⅔ duration), no bounce |
| Drawer / sheet / modal | CSS or `motion/react` spring | `200–400ms` | `var(--ease-drawer)` or critically damped spring |
| Shared active tab indicator | `motion/react` `layoutId` | Spring | `{ type: "spring", duration: 0.28, bounce: 0 }` |
| Toast (Sonner) | CSS `transition: transform` | `400ms` | `ease` (interruptible when stacking) |

**Hard cap:** Standard UI animations stay **under `300ms`** (modals, drawers, sheets, and toasts are the only exceptions, up to `400–500ms`).

---

## 3. Apple HIG Spring Physics & Direct Manipulation

Springs simulate physical continuity: they start from the live on-screen presentation value, carry release velocity, and reverse smoothly when interrupted mid-flight.

### Designer-Friendly Spring Presets (`motion/react`)

Prefer Apple's `duration` + `bounce` parameterization over opaque stiffness/damping guesses:

```ts
// Critically damped default (damping ratio 1.0) — crisp, zero overshoot
export const SPRING_SNAPPY = { type: "spring", duration: 0.3, bounce: 0 } as const;

// Smooth reposition / sheet / drawer (damping ratio 1.0)
export const SPRING_SMOOTH = { type: "spring", duration: 0.4, bounce: 0 } as const;

// Momentum flick / drag release ONLY (damping ratio ~0.8) — subtle physical bounce
export const SPRING_MOMENTUM = { type: "spring", duration: 0.4, bounce: 0.2 } as const;
```

- **Default to `bounce: 0`** for menus, tabs, panels, and state switches.
- **Reserve bounce (`0.15–0.25`)** strictly for momentum gestures (flick, throw, drag-to-dismiss).
- **Split opacity from spring:** Never drive `opacity`, `color`, or `filter` with an underdamped spring — opacity clamps at `1` and stalls its tail. Run opacity on a short linear/ease-out tween alongside the positional spring.
- **Decompose 2D gestures** into independent X and Y springs.

### Momentum Projection & Soft Boundaries (WWDC 2018)

When a user flicks a drawer, sheet, or carousel, project where the gesture is headed instead of snapping to the nearest stop from the release point:

```ts
// Apple's exact exponential-decay momentum projection (0.998 normal, 0.99 snappy)
export function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

// Progressive rubber-band resistance past a boundary (never a dead brick wall)
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
```

- **Pointer capture + grab offset:** Call `el.setPointerCapture(e.pointerId)` on `pointerdown`, store `grabOffset`, require `~10px` hysteresis before locking drag direction, track the last 3–5 `{ pos, t }` samples for release velocity, and dismiss on flick (`|distance| / elapsedMs > 0.11`) without forcing a 50% drag threshold.

---

## 4. Tactile Micro-Interaction Rules

1. **Respond on pointer-down (`:active`), never only on `click`:**
   ```css
   .btn {
     transition: transform 140ms var(--ease-out), background-color 140ms ease;
   }
   .btn:active:not(:disabled) {
     transform: scale(0.97);
   }
   ```
2. **Never animate from `scale(0)`:** Nothing in nature appears from zero area. Start popovers/menus at `scale(0.95)` + `opacity: 0`.
3. **Origin-aware popovers:** Set `transform-origin: var(--transform-origin)` on Base UI popovers/menus/tooltips so they emerge from their trigger. Keep **modals centered** (`transform-origin: center`).
4. **Instant subsequent tooltips:** Delay the first tooltip (`~300–400ms`); skip delay and animation (`[data-instant] { transition-duration: 0ms; }`) when gliding across adjacent toolbar buttons.
5. **Interruptibility:** Use CSS transitions + `@starting-style` (not `@keyframes`) for toasts, toggles, and disclosures that can fire rapidly.
6. **Asymmetric hold-to-confirm:** Slow deliberate press (`clip-path` `1.5s–2s linear`) + snappy cancel release (`180ms var(--ease-out)`).
7. **Subtle crossfade blur:** When swapping two icons or labels feels visually disjointed, bridge with `filter: blur(2px)` (never `> 8px`, never continuous, dropped under reduced motion).
8. **Gate hover motion for touch devices:** Wrap hover transforms in `@media (hover: hover) and (pointer: fine)` so mobile taps never leave sticky hover states.

---

## 5. Honest Loaders & Async Feedback

| Wait duration | Pattern | Guardrails |
|---|---|---|
| **`< 150ms`** | No loader | Avoid flash of spinner (delay indicator mount by `120–150ms`). |
| **`150ms – 1.5s`** | Structural skeleton or crisp spinner | Skeletons match final line height, column count, and `aspect-ratio` (zero CLS). Faster spinner rotation (`~650–800ms/rev` linear) improves perceived speed. |
| **`1.5s – 10s`** | Determinate progress or named phase steps | Show real milestones (`Extracting frames -> Measuring curve -> Writing tokens`), never fake asymptotic 99% bars. |
| **`> 10s` / streaming** | Streaming tokens + live elapsed `tabular-nums` timer + Cancel | Keep completed content interactive while the tail streams. |

**Mandatory loader hygiene:**
- **Paused means still:** A paused sync, recorder, or stream stops moving immediately. On hover/focus, morph live status dots/bars in place into their Stop/Pause control where appropriate.
- **No infinite loops off-screen or in hidden tabs:** Pause CSS animations and `requestAnimationFrame` loops via `IntersectionObserver` and `document.addEventListener("visibilitychange", ...)` (`data-doc-hidden="true"`).
- **One-shot shimmers only:** If a sheen crosses a newly arrived panel, play it once and remove the class on `animationend`.

---

## 6. Compositor Performance & Accessibility Parity

- **Compositor properties only:** Animate `transform` and `opacity` (`clip-path` allowed for reveals/wipes; CSS grid `0fr -> 1fr` for accordions). Never `transition: all`.
- **Never drive child transforms from a parent CSS variable** — it forces style recalculation across every descendant; set `transform` on the moving element directly.
- **Never interleave DOM reads and writes** in the same frame — batch reads before writes (FLIP pattern). Never drive animations from `scroll` event listeners (use CSS `animation-timeline: view()` or `IntersectionObserver`).
- **Keep frame budget `<= 2ms/frame`** (within `16.6ms` 60fps budget); apply `will-change` only temporarily during an active gesture, never globally.
- **Motion never owns visibility:** Content must never be stranded at `opacity: 0` if JS fails, hydration stalls, print runs, or `prefers-reduced-motion: reduce` is enabled.
- **Three media queries ship with every component:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    .popover, .sheet {
      transition: opacity 160ms ease !important;
      transform: none !important;
    }
  }
  ```
  Keep short opacity/colour state cues under reduced motion so the user still sees what changed; strip slides, scales, springs, blurs, and parallax.
