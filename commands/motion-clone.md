---
name: motion-clone
description: Extract 16ms (60fps) frames from a reference video or screen recording using ffmpeg, measure exact duration/stagger/overshoot curves, and emit exact CSS or Motion (motion/react) spring code.
argument-hint: "<path-to-video.mp4> [optional start-seconds duration-seconds]"
---

# `/motion-clone` — `ffmpeg` 16ms Frame Extraction → Exact Motion Spring Curves

Never guess easing curves or durations by eye. Extract 60fps (`16.67ms/frame`) frames with `ffmpeg`, measure the actual trajectory, and emit production CSS or `motion/react` spring code with reduced-motion parity.

## Prerequisites

Load the `design-craft` skill and read:
- `references/video-motion-cloning.md`
- `references/loaders-and-motion.md`

## Step 1 — Inspect Source Video Cadence

Run `ffprobe` on the reference file to capture native framerate, dimensions, and duration:

```bash
ffprobe -v error -select_streams v:0 \
  -show_entries stream=r_frame_rate,nb_frames,duration,width,height \
  -of default=noprint_wrappers=1 "<video-path>"
```

## Step 2 — Extract 16ms (60fps) Frames & Contact Sheet

Extract frames into `/tmp/motion-frames` (use `-ss` and `-t` if the user gave a trim window so we focus cleanly on the interaction):

```bash
OUT=/tmp/motion-frames
rm -rf "$OUT" && mkdir -p "$OUT"

ffmpeg -v error -i "<video-path>" -vf "fps=60" "$OUT/frame_%04d.png"

ffmpeg -v error -i "<video-path>" \
  -vf "fps=60,scale=360:-1,drawtext=text='f%{n} %{pts\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.75,tile=6x6" \
  -frames:v 1 "$OUT/contact_sheet.png"
```

## Step 3 — Inspect Frames & Measure Exact Parameters

Open `/tmp/motion-frames/contact_sheet.png` (and individual key frames `f0`, `f25%`, `f50%`, `f75%`, peak, `f1`) with `read_file` and build an exact measurement table:

| Element | `f0` | `fp` (peak) | `f1` (settle) | Duration (ms) | Stagger (ms) | Transform / Opacity / Blur | `p(0.25)` / `p(0.50)` / `p(0.75)` | Fitted Curve or Spring |
|---|---|---|---|---|---|---|---|---|

Apply the Frequency Gate first (`references/loaders-and-motion.md`): if the target control is a 100+/day keyboard action, flag that it should NOT be animated before generating code.

## Step 4 — Emit Production Code (With Mandatory Guards)

Choose the cheapest tool that matches the measured physics:
- **CSS Transition (`@starting-style` + custom `cubic-bezier`)** for non-overshooting popovers, press states, and interruptible state toggles.
- **`motion/react` Spring** (`{ type: "spring", duration, bounce }` — splitting `opacity` onto a separate short ease-out tween!) for overshoot, shared `layoutId` travel, or interruptible gestures.

Every emitted implementation MUST include:
- Compositor-only properties (`transform`, `opacity`, or `clip-path`; never `transition: all`, never `scale(0)`).
- Trigger-anchored `transform-origin` for popovers (`center` for modals).
- `@media (hover: hover) and (pointer: fine)` gating on any hover motion.
- `@media (prefers-reduced-motion: reduce)` / `useReducedMotion()` substitute (clean opacity crossfade, zero slide/overshoot).
- `document.hidden` / `IntersectionObserver` pause guard if any continuous loop exists.

## Step 5 — Round-Trip Verification

When implemented in a live app, capture the result via Playwright or screen recording, re-extract 60fps frames into `/tmp/motion-frames-verify`, and confirm frame count (`f1 - f0`) and overshoot match the reference within `±1` frame (`±16.7ms`).
