# Agent-Callable & Generative UI (OpenUI / Glaze Pattern)

When an AI agent streams structured UI components instead of raw markdown walls, the interface must preserve the exact same **15 Craft Laws**, accessibility guarantees, and layout stability as hand-authored product views.

---

## 1. Architecture: Strict Component Registry

Never let an LLM emit arbitrary raw HTML, unvalidated CSS, or `dangerouslySetInnerHTML`. Expose a finite, typed **component catalog** (OpenUI / Glaze / AI SDK `streamUI` / `useObject` pattern) backed by Zod schemas:

```ts
import { z } from "zod";

export const MetricStripSchema = z.object({
  kind: z.literal("metric_strip"),
  title: z.string(),
  items: z.array(
    z.object({
      label: z.string(),
      value: z.string().nullable(), // null renders "—" (Law 13), never "0"
      delta: z.string().optional(),
      tone: z.enum(["neutral", "ok", "warn", "danger"]).default("neutral"),
    }),
  ).min(1).max(6),
});

export const DataTableSchema = z.object({
  kind: z.literal("data_table"),
  caption: z.string(),
  columns: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      align: z.enum(["left", "right"]).default("left"),
      numeric: z.boolean().default(false),
    }),
  ),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number(), z.null()]))),
});

export const ActionProposalSchema = z.object({
  kind: z.literal("action_proposal"),
  summary: z.string(),
  destructive: z.boolean().default(false),
  primaryLabel: z.string(),
  secondaryLabel: z.string().optional(),
  toolCallId: z.string(),
});

export const CraftBlockSchema = z.discriminatedUnion("kind", [
  MetricStripSchema,
  DataTableSchema,
  ActionProposalSchema,
]);
```

---

## 2. Streaming Geometry & Zero Layout Jump

Streaming partial JSON into UI causes severe visual thrash unless geometry is reserved upfront:

1. **Reserve container geometry immediately.** The moment a block's `kind` token arrives, mount its structural skeleton with final header height, hairline dividers, and `min-h` / `aspect-ratio` — never pop in full cards abruptly.
2. **Partial-safe rendering.** Guard every streamed array and field (`items ?? []`, `value ?? "—"`). Never crash on partial strings or unclosed objects; validate each chunk with `.safeParse()` or a tolerant partial-JSON parser.
3. **One container, hairlines inside.** Follow Law 8 — render streamed metric strips, checklists, and citations on one clean surface separated by `1px` hairlines (`border-divider`), never a stack of nested shadowed cards.
4. **Live updates stay calm.** Use `tabular-nums` on every streaming count, token total, latency, or currency cell so columns never jitter as digits arrive.
5. **Announce politely.** Wrap the streaming region in `aria-live="polite"` with `aria-busy={isStreaming}`; keep focus untouched while tokens stream.

---

## 3. Glaze / Elevated Surface Discipline for AI Blocks

AI-generated artifacts often sit inside a chat rail or split workspace alongside dense operational tables:

- **Distinguish agent proposals from committed records** using a subtle surface step (`bg-subtle` or `bg-raised` + `1px` `border-default` hairline) — NEVER neon purple/cyan gradients or pulsing AI sparkles.
- **Glaze specular border** (optional, expressive or floating artifact preview only): `1px` translucent hairline + subtle inset top catch-light (`inset 0 1px 0 rgba(255,255,255,0.08)` dark / `0.6` light). Always honour `prefers-reduced-transparency` and `prefers-contrast: more`.
- **Single-pass arrival sheen (optional):** If a newly generated block uses a light sweep on completion, play it **once** (`700ms var(--ease-out)`) and strip the class on `animationend`. Never loop a shimmer after streaming stops.
- **No reading prose on translucent glass:** Keep streamed summaries, tables, and diffs on opaque surfaces so WCAG AA (`>= 4.5:1`) contrast is guaranteed.

---

## 4. Tool Execution & Human-in-the-Loop Safety

Every agent-callable UI action that mutates state follows Law 7 (destructive separation) and Apple HIG Agency/Responsibility:

| Risk Level | UI Pattern | Confirmation |
|---|---|---|
| **Read / filter / navigate** | Inline quiet button or chip | Executes immediately |
| **Reversible write** | Primary action button + Sonner toast with **Undo** | Single click + undo window |
| **Irreversible / external write** (delete, send email, charge, deploy) | Separated danger button (`ml-auto`) + preview diff | Explicit confirmation in system `AlertDialog` |

- Always expose a **Cancel / Stop generation** button while streaming.
- Always render a clean **Fallback card** when a tool fails (`role="alert"` with exact error reason + Retry button) or when an unknown `kind` arrives (graceful structured JSON disclosure, never a blank box).

---

## 5. Checklist for `/gen-ui` Components

- [ ] Every block type has a strict Zod schema in a central registry.
- [ ] Partial/streaming states render stable skeletons with zero CLS and `—` for pending metrics.
- [ ] All copy uses sentence case (Law 1); numeric cells are right-aligned `tabular-nums` (Law 5).
- [ ] Destructive tool approvals are spatially separated from safe actions and gated by `AlertDialog` (Law 7).
- [ ] Zero purple/multicolor AI gradients, zero infinite post-completion shimmers, zero `dangerouslySetInnerHTML`.
- [ ] Keyboard focus and screen-reader announcements (`aria-live="polite"`, `aria-busy`) tested live.
