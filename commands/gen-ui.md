---
name: gen-ui
description: Design and build streaming, schema-validated agent-callable UI components (OpenUI / Glaze / AI SDK pattern) with zero layout jump, strict craft compliance, and safe human-in-the-loop actions.
argument-hint: "[agent block or generative UI surface to build]"
---

# `/gen-ui` — Stream Agent-Callable OpenUI / Glaze Components

Build structured, streaming generative UI blocks that agents invoke via typed schemas — never raw HTML dumps, never unvalidated markdown soup, and never neon AI-slop gradients.

## Prerequisites

Load the `design-craft` skill and read:
- `references/agent-callable-ui.md`
- `references/15-craft-laws.md`
- `references/stack-and-primitives.md`

## Build Sequence

### 1. Define the Strict Zod Component Registry
- Create or extend a central schema registry (`lib/gen-ui/registry.ts` or repo equivalent) defining discriminated-union Zod schemas for every allowed component `kind` (e.g., `metric_strip`, `data_table`, `diff_preview`, `action_proposal`, `status_timeline`).
- Model missing/unmeasured numeric values as `nullable()` so the renderer displays `—` (Law 13), never `0`.
- Reject unknown fields cleanly and provide a graceful fallback block for unrecognized `kind` values or tool errors (`role="alert"` + Retry).

### 2. Build Streaming-Safe, Zero-CLS Renderers
- Mount a geometry-matched skeleton the instant a block's `kind` arrives (reserved header height, `aspect-ratio`, hairline rows) so streaming fields fill in without shifting surrounding messages.
- Guard partial payloads (`items ?? []`, tolerant field defaults) so partial JSON chunks never throw.
- Apply `aria-live="polite"` and `aria-busy={isStreaming}` on the streaming container without stealing keyboard focus.
- Render all numbers, counts, latencies, and currency values in right-aligned `tabular-nums` (Law 5).

### 3. Apply Craft & Glaze Surface Restraint
- Distinguish agent-generated artifacts with a calm tonal surface step (`bg-subtle` or `bg-raised` + `1px` `border-default` hairline) and optional subtle top specular edge on elevated preview shells — **zero purple/cyan AI gradients**, **zero infinite shimmer loops after completion**.
- Keep reading copy and tables on opaque surfaces so WCAG AA (`>= 4.5:1`) contrast is guaranteed in both light and dark modes.
- If using an arrival sheen on completion, run it **once** (`700ms var(--ease-out)`) and drop the class on `animationend`.

### 4. Wire Human-in-the-Loop Tool Actions Safely
- Read-only / filter actions execute inline.
- Reversible writes pair with a Sonner toast offering **Undo**.
- Irreversible or external writes (delete, send, deploy, charge) separate the danger button (`ml-auto`), display a clear preview diff, and confirm through the system `AlertDialog` (Law 7).
- Always provide an accessible **Stop generating** control while streaming.

### 5. Verify Live
- Test all 5 states: Streaming (partial payload), Complete, Empty, Tool Error (`role="alert"`), and Unknown Block Fallback.
- Run `/design-review` (`scripts/visual-audit.mjs`) in light and dark themes across desktop, split, and mobile viewports.
