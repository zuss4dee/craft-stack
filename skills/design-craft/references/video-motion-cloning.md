# Video & Prototype Motion Cloning (`ffmpeg` 16ms Frame Extraction)

Never eyeball a reference video and guess `300ms ease-in-out`. Extract frames at native 60fps (`16.67ms/frame`) with `ffmpeg`, measure exact displacement/scale/opacity trajectories, and translate directly into CSS curves or `motion/react` springs.

---

## 1. Inspect Source Cadence First

Always read the exact framerate and duration via `ffprobe` so frame-index-to-millisecond math is exact:

```bash
ffprobe -v error -select_streams v:0 \
  -show_entries stream=r_frame_rate,nb_frames,duration,width,height \
  -of default=noprint_wrappers=1 reference.mp4
```

- At `60fps`, each frame = **`16.67ms`**.
- At `120fps` (ProMotion capture), each frame = **`8.33ms`**.
- At `30fps`, each frame = **`33.33ms`**.

---

## 2. Extract 16ms Frames & Numbered Contact Sheet

Extract every frame at 60fps (`16.67ms` cadence) and generate a timestamped + frame-numbered contact sheet to spot start, peak, overshoot, and settle frames immediately:

```bash
OUT=/tmp/motion-frames
rm -rf "$OUT" && mkdir -p "$OUT"

# 1. Raw 60fps (16.67ms/frame) PNG sequence
ffmpeg -v error -i reference.mp4 -vf "fps=60" "$OUT/frame_%04d.png"

# 2. Numbered contact sheet with millisecond timestamps (6x6 grid)
ffmpeg -v error -i reference.mp4 \
  -vf "fps=60,scale=360:-1,drawtext=text='f%{n} %{pts\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.75,tile=6x6" \
  -frames:v 1 "$OUT/contact_sheet.png"
```

If the clip is longer than 0.6s (36 frames at 60fps), trim to the exact interaction window first (`-ss 00:00:01.20 -t 0.60`):

```bash
ffmpeg -v error -ss 00:00:01.20 -t 0.60 -i reference.mp4 -vf "fps=60" "$OUT/frame_%04d.png"
```

---

## 3. Measure Trajectory Parameters

Inspect the contact sheet and key individual frames (`f0`, `f25%`, `f50%`, `f75%`, peak, `f1`) and record a measurement table for every animated element:

| Metric | Formula / Observation |
|---|---|
| **Start frame (`f0`)** | First frame where position, scale, opacity, clip-path, or blur changes. |
| **Peak / overshoot frame (`fp`)** | Frame where element reaches max displacement (if `fp < f1`, motion is an underdamped spring). |
| **Settle frame (`f1`)** | First frame where pixel diff vs next frame hits zero. |
| **Duration (`ms`)** | `((f1 - f0) / fps) * 1000` (e.g., 10 frames @ 60fps = `167ms`). |
| **Stagger (`ms`)** | `((f0_child_2 - f0_child_1) / fps) * 1000` (keep `30–80ms`, never block interaction). |
| **Transform deltas** | `dx`, `dy` (px or `%`), `scale_start -> 1.0`, `opacity_start -> 1.0`, `blur` (`<= 8px`), `transform-origin`. |
| **Normalized progress `p(t)`** | `(x(t) - x0) / (x1 - x0)` sampled at `t = 0.25`, `0.50`, `0.75`. |

### Curve Classification Table

| Measured `p(0.25)` / `p(0.50)` / `p(0.75)` | Motion Type | Production Mapping |
|---|---|---|
| `0.55–0.70` / `0.84–0.92` / `0.96–0.99`, no overshoot | Strong ease-out | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `0.45–0.58` / `0.78–0.88` / `0.94–0.98`, iOS sheet feel | Drawer ease-out | `cubic-bezier(0.32, 0.72, 0, 1)` |
| `0.12–0.20` / `0.50` / `0.80–0.88`, symmetric S | Strong ease-in-out | `cubic-bezier(0.77, 0, 0.175, 1)` |
| `p(t)` stays `<= 1.0`, snappy exponential tail | Critically damped spring | `{ type: "spring", duration: (f1-f0)/fps, bounce: 0 }` |
| `p(fp) = 1.03–1.08` then settles to `1.0` | Subtle spring | `{ type: "spring", duration: (f1-f0)/fps, bounce: 0.15 }` |
| `p(fp) = 1.09–1.18` then settles to `1.0` | Expressive momentum spring | `{ type: "spring", duration: (f1-f0)/fps, bounce: 0.25 }` |

*Tip:* If you prefer traditional physics (`stiffness` / `damping` / `mass`), compute natural frequency `ω = 2π / response` → `stiffness = ω²`, `damping = 2 * dampingRatio * ω` (with `mass = 1`). Example: `response = 0.32s`, `dampingRatio = 1.0` → `stiffness ≈ 385, damping ≈ 39`.

---

## 4. Translate to Production Code (With Guards)

**CSS (popovers, buttons, interruptible micro-transitions):**
```css
.menu-panel {
  transform-origin: var(--transform-origin);
  transition:
    transform 167ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 133ms ease-out;
}
.menu-panel[data-starting-style],
.menu-panel[data-ending-style] {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}
@media (prefers-reduced-motion: reduce) {
  .menu-panel {
    transition: opacity 140ms ease;
    transform: none !important;
  }
}
```

**`motion/react` (springs, shared layout, gestures):**
```tsx
import { motion, useReducedMotion } from "motion/react";

export function SpringCard({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
      transition={
        reduced
          ? { duration: 0.14, ease: "easeOut" }
          : {
              y: { type: "spring", duration: 0.32, bounce: 0 },
              scale: { type: "spring", duration: 0.32, bounce: 0 },
              opacity: { duration: 0.16, ease: "easeOut" },
            }
      }
    >
      {children}
    </motion.div>
  );
}
```

---

## 5. Round-Trip Frame Verification

1. Capture your implemented interaction (Playwright `recordVideo` or screen recording).
2. Extract 60fps frames into `/tmp/motion-frames-verify`.
3. Compare frame delta (`f1 - f0`), peak overshoot, and transform-origin side-by-side against the reference contact sheet.
4. Verify `prefers-reduced-motion: reduce` switches cleanly to an opacity crossfade with zero stuck `opacity: 0` elements.
