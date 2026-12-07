# craft-stack

A `gstack`-style design engineering toolkit for Paradev, Claude Code, Codex, and Gemini CLI — combining **6 executable slash commands**, a distilled **`design-craft` skill** (synthesizing Apple HIG fluid physics, the 15 Craft Laws, Cursor/Minor Adventures icon-building craft, glass/surface restraint, and role-based typography), and a **headless Playwright + `axe-core` visual audit gate**.

---

## Quick Start

### Global install (recommended)

```bash
git clone https://github.com/zuss4dee/craft-stack.git
cd craft-stack
./setup
```

Installs into `~/.craft-stack`, links slash commands into `~/.agents/commands/` & `~/.claude/commands/`, links the `design-craft` skill across `~/.agents`, `~/.claude`, `~/.codex`, and `~/.gemini`, and installs Playwright + `axe-core` for the visual audit runner.

### Repo-local install

```bash
./setup --local /path/to/your-repo
```

Copies slash commands, `design-craft`, and `.craft-stack/scripts/visual-audit.mjs` directly into the target repo's `.agents/`, `.claude/`, and `.craft-stack/` directories.

---

## Slash Commands

| Command | Purpose |
|---|---|
| `/design-spec` | Locks layout architecture, elevation bundle, role-based type scale, and Tailwind v4 `@theme inline` tokens in `DESIGN.md` — and purges conflicting legacy CSS first. |
| `/design-build` | Builds clean, accessible React 19 + Tailwind v4 UI using Base UI / shadcn/ui primitives while enforcing all 15 Craft Laws and fluid motion standards. |
| `/design-review` | Runs `scripts/visual-audit.mjs` (headless Playwright + `axe-core`) across `1440px`, `1280px`, `840px`, and `390px` in light & dark themes, inspects screenshots, and outputs a `Before \| After \| Why` critique. |
| `/design-fix` | Surgical polish pass fixing 15 Craft Law violations, contrast failures, baseline/spacing defects, and motion hygiene without unnecessary refactors. |
| `/gen-ui` | Builds streaming, Zod-validated agent-callable OpenUI / Glaze AI components with reserved skeleton geometry, zero CLS, and safe human-in-the-loop approvals. |
| `/motion-clone` | Extracts `16.67ms` (60fps) frames via `ffmpeg`, measures start/peak/settle trajectories, and emits exact CSS or `motion/react` spring code with reduced-motion parity. |

---

## Architecture

```text
craft-stack/
├── README.md
├── package.json                      # Playwright + axe-core runtime deps
├── setup                             # Executable global + --local repo installer
├── commands/                         # Slash commands triggered via `/` in Paradev & Claude Code
│   ├── design-spec.md
│   ├── design-build.md
│   ├── design-review.md
│   ├── design-fix.md
│   ├── gen-ui.md
│   └── motion-clone.md
├── skills/
│   └── design-craft/
│       ├── SKILL.md
│       └── references/
│           ├── 15-craft-laws.md
│           ├── icon-building-system.md
│           ├── agent-callable-ui.md
│           ├── loaders-and-motion.md
│           ├── stack-and-primitives.md
│           ├── video-motion-cloning.md
│           └── playwright-visual-gate.md
└── scripts/
    └── visual-audit.mjs              # Headless Playwright + axe-core screenshot & contrast runner
```

---

## Headless Visual Audit Runner

Run the visual & WCAG 2.1 AA gate directly against any running dev server or static HTML fixture:

```bash
node ~/.craft-stack/scripts/visual-audit.mjs \
  --url http://localhost:3000 \
  --routes /,/settings \
  --themes light,dark \
  --viewports 1440x900,1280x800,840x900,390x844 \
  --reduced-motion \
  --out /tmp/craft-audit
```

Every run checks:
- **WCAG 2.1 AA (`axe-core`)** — colour contrast, accessible names, labels, landmarks, headings
- **Zero horizontal overflow** across desktop, laptop, narrow split, and mobile viewports
- **Computed fonts** — loaded `document.fonts` and serif fallback detection
- **15 Craft Law DOM heuristics** — unlabeled inputs, unnamed icon buttons, `px <= py` text buttons, `transition: all`, arbitrary `z-index >= 1000`, stranded `opacity: 0` containers
- **Reduced-motion parity** (`--reduced-motion`) and zero console/page errors
- **Full-page PNG screenshots** + structured `report.json`

---

## Upstream Distillations & Attribution

`craft-stack` distills and unifies the sharpest rules from:
- **[The Making of Cursor's Icons — Marek Minor / Minor Adventures](https://www.minoradventures.co/blog/the-making-of-cursors-icons)** — Complete custom icon-building system: two optical grids (`16px @ 1.25px` / `24px @ 1.5px`), exact four optical shapes (`13×13` / `14×14` / `14×11` / `11×14` and `19×19` / `21×21` / `21×17` / `17×21`), `0°/90°/45°` rounded technical construction, ink-trap optical breaks, junction stroke thinning, 5-tier dot ladder (`1.5`–`4.0px`), `>= 3u` minimum cuts, 3-file Figma consistency infrastructure, codepoint-preserving migration, companion site, and automated single-command `ship it` release pipeline.
- **[emilkowalski/skills](https://github.com/emilkowalski/skills)** — Frequency-gated animation, strong custom curves, `:active` tactile press (`scale(0.97)`), no `scale(0)` / `ease-in`, origin-aware popovers, `@starting-style`, and Apple WWDC *Designing Fluid Interfaces* (springs, momentum projection, rubber-banding, optical typography).
- **[ibelick/skills](https://github.com/ibelick/skills)** — Anti-slop UI baseline (`h-dvh`, `size-*`, `cn()`, fixed `z-index`), compositor-only motion performance, FLIP batching, and native HTML accessibility discipline.
- **[Mihirmodi27/interface-skills](https://github.com/Mihirmodi27/interface-skills)** — Four-level elevation bundles, unboxed content / one-object card law, dark-theme lightening lift, one-light layered shadows, real glass material (`blur + saturate + defensive tint + hairline + shadow + fallback order`), and role-based typographic systems.
- **[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)** — Tailwind v4 + shadcn/ui composition, CLS prevention, and multi-viewport visual verification patterns.
