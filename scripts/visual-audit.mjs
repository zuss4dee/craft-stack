#!/usr/bin/env node
/**
 * craft-stack — Headless Playwright + axe-core Visual Audit & Contrast Gate
 *
 * Captures multi-viewport, light/dark full-page screenshots, runs WCAG 2.1 AA
 * accessibility & contrast checks via axe-core, verifies loaded fonts, detects
 * horizontal overflow, checks reduced-motion visibility, and runs 15 Craft Law
 * DOM heuristics.
 *
 * Usage:
 *   node visual-audit.mjs --url http://localhost:3000 [options]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function printHelp() {
  console.log(`
craft-stack visual-audit — Headless Playwright + axe-core visual & contrast runner

Usage:
  node visual-audit.mjs --url <baseUrl> [options]

Options:
  --url <url>           Target base URL or file:// URL (required)
  --routes <csv>        Comma-separated routes (default: /)
  --themes <csv>        Themes to audit: light,dark (default: light,dark)
  --viewports <csv>     Viewport WxH list (default: 1440x900,1280x800,840x900,390x844)
  --out <dir>           Output directory for PNGs + report.json (default: /tmp/craft-audit)
  --wait-ms <ms>        Extra settle delay after networkidle (default: 300)
  --reduced-motion      Also verify prefers-reduced-motion: reduce visibility
  --strict              Fail on moderate/minor axe violations & craft warnings too
  --help                Show this help
`.trim());
}

function parseArgs(argv) {
  const opts = {
    url: "",
    routes: ["/"],
    themes: ["light", "dark"],
    viewports: [
      { name: "desktop-1440", width: 1440, height: 900 },
      { name: "laptop-1280", width: 1280, height: 800 },
      { name: "split-840", width: 840, height: 900 },
      { name: "mobile-390", width: 390, height: 844 },
    ],
    out: "/tmp/craft-audit",
    waitMs: 300,
    reducedMotion: false,
    strict: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[++i];
    } else if (arg === "--routes" && argv[i + 1]) {
      opts.routes = argv[++i]
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);
    } else if (arg === "--themes" && argv[i + 1]) {
      opts.themes = argv[++i]
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t === "light" || t === "dark");
    } else if (arg === "--viewports" && argv[i + 1]) {
      opts.viewports = argv[++i]
        .split(",")
        .map((pair) => pair.trim())
        .filter(Boolean)
        .map((pair) => {
          const [w, h] = pair.toLowerCase().split("x").map(Number);
          if (!w || !h) {
            throw new Error(`Invalid viewport "${pair}". Expected WxH, e.g. 1440x900`);
          }
          return { name: `${w}x${h}`, width: w, height: h };
        });
    } else if (arg === "--out" && argv[i + 1]) {
      opts.out = path.resolve(argv[++i]);
    } else if (arg === "--wait-ms" && argv[i + 1]) {
      opts.waitMs = Number(argv[++i]) || 0;
    } else if (arg === "--reduced-motion") {
      opts.reducedMotion = true;
    } else if (arg === "--strict") {
      opts.strict = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function resolveDependency(pkgName) {
  const candidates = [
    path.resolve(__dirname, "..", "package.json"),
    path.join(os.homedir(), ".craft-stack", "package.json"),
    path.resolve(process.cwd(), "package.json"),
  ];

  for (const manifest of candidates) {
    if (!fs.existsSync(manifest)) continue;
    try {
      const req = createRequire(manifest);
      return { mod: req(pkgName), resolvedPath: req.resolve(pkgName) };
    } catch {
      // try next search root
    }
  }

  try {
    const req = createRequire(import.meta.url);
    return { mod: req(pkgName), resolvedPath: req.resolve(pkgName) };
  } catch {
    return null;
  }
}

function findCachedChromium() {
  const cacheRoots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
  ].filter(Boolean);

  for (const root of cacheRoots) {
    if (!fs.existsSync(root)) continue;
    const entries = fs
      .readdirSync(root)
      .filter((d) => d.startsWith("chromium_headless_shell-") || d.startsWith("chromium-"))
      .sort()
      .reverse();

    for (const entry of entries) {
      const dir = path.join(root, entry);
      const binCandidates = [
        path.join(dir, "chrome-mac-arm64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"),
        path.join(dir, "chrome-mac-x64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"),
        path.join(dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
        path.join(dir, "chrome-headless-shell-mac-arm64", "chrome-headless-shell"),
        path.join(dir, "chrome-headless-shell-mac-x64", "chrome-headless-shell"),
        path.join(dir, "chrome-linux", "chrome"),
        path.join(dir, "chrome-linux", "headless_shell"),
      ];
      for (const bin of binCandidates) {
        if (fs.existsSync(bin)) return bin;
      }
    }
  }
  return null;
}

function buildTargetUrl(baseUrl, route) {
  if (baseUrl.startsWith("file://")) {
    return baseUrl;
  }
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanRoute = route.startsWith("/") ? route : `/${route}`;
  return `${cleanBase}${cleanRoute}`;
}

function slugifyRoute(route) {
  const slug = route.replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
  return slug || "root";
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    const cachedBin = findCachedChromium();
    if (cachedBin) {
      return await chromium.launch({ headless: true, executablePath: cachedBin });
    }
    throw err;
  }
}

async function runCraftHeuristics(page) {
  return page.evaluate(() => {
    const warnings = [];

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    // 1. Horizontal overflow
    const overflowPx = Math.max(
      0,
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    // 2. Computed fonts
    const bodyStyle = window.getComputedStyle(document.body);
    const bodyFontFamily = bodyStyle.fontFamily;
    const loadedFonts = [];
    if (document.fonts) {
      for (const f of document.fonts) {
        if (f.status === "loaded" && !loadedFonts.includes(f.family)) {
          loadedFonts.push(f.family);
        }
      }
    }
    if (/^"?Times(\s+New\s+Roman)?"?/i.test(bodyFontFamily.trim())) {
      warnings.push({
        law: "Law 11 (Typography)",
        severity: "high",
        message: `Body font fell back to default serif (${bodyFontFamily}).`,
      });
    }

    // 3. Unlabeled visible form controls (Law 2)
    const inputs = Array.from(document.querySelectorAll("input, select, textarea")).filter(
      (el) => el.type !== "hidden" && isVisible(el),
    );
    let unlabeledInputs = 0;
    for (const el of inputs) {
      const hasAria = Boolean(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby"));
      const hasLabel = Boolean(el.labels && el.labels.length > 0);
      if (!hasAria && !hasLabel) unlabeledInputs++;
    }
    if (unlabeledInputs > 0) {
      warnings.push({
        law: "Law 2 (Persistent labels)",
        severity: "high",
        message: `${unlabeledInputs} visible form control(s) lack a persistent <label> or aria-label.`,
      });
    }

    // 4. Icon-only buttons without accessible name (Law 12) + asymmetric padding check (Law 4)
    const buttons = Array.from(document.querySelectorAll("button, [role='button']")).filter(isVisible);
    let unnamedButtons = 0;
    let symmetricTextButtons = 0;
    for (const btn of buttons) {
      const text = (btn.textContent || "").trim();
      const aria = (btn.getAttribute("aria-label") || btn.getAttribute("aria-labelledby") || btn.getAttribute("title") || "").trim();
      if (!text && !aria) unnamedButtons++;

      if (text.length >= 2) {
        const cs = window.getComputedStyle(btn);
        const px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
        const py = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        if (py > 0 && px <= py) {
          symmetricTextButtons++;
        }
      }
    }
    if (unnamedButtons > 0) {
      warnings.push({
        law: "Law 12 (Accessible icon buttons)",
        severity: "high",
        message: `${unnamedButtons} icon-only button(s) missing aria-label or accessible name.`,
      });
    }
    if (symmetricTextButtons > 0) {
      warnings.push({
        law: "Law 4 (Asymmetric padding px > py)",
        severity: "moderate",
        message: `${symmetricTextButtons} text button(s) have horizontal padding <= vertical padding.`,
      });
    }

    // 5. transition: all & arbitrary z-index >= 1000 (Law 15 & Anti-slop baseline)
    let transitionAllCount = 0;
    let arbitraryZIndexCount = 0;
    let strandedOpacityZero = 0;
    const allEls = Array.from(document.querySelectorAll("body *")).slice(0, 1500);
    for (const el of allEls) {
      const cs = window.getComputedStyle(el);
      if (cs.transitionProperty === "all" && parseFloat(cs.transitionDuration) > 0) {
        transitionAllCount++;
      }
      const z = Number(cs.zIndex);
      if (Number.isFinite(z) && z >= 1000) {
        arbitraryZIndexCount++;
      }
      if (
        (el.tagName === "MAIN" || el.tagName === "SECTION" || el.tagName === "ARTICLE") &&
        cs.display !== "none" &&
        cs.visibility !== "hidden" &&
        parseFloat(cs.opacity) === 0
      ) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 100 && rect.height > 60) {
          strandedOpacityZero++;
        }
      }
    }
    if (transitionAllCount > 0) {
      warnings.push({
        law: "Law 15 (Explicit compositor transitions)",
        severity: "moderate",
        message: `${transitionAllCount} element(s) use transition: all instead of explicit transform/opacity properties.`,
      });
    }
    if (arbitraryZIndexCount > 0) {
      warnings.push({
        law: "Law 14 (Fixed z-index ladder)",
        severity: "moderate",
        message: `${arbitraryZIndexCount} element(s) use arbitrary z-index >= 1000.`,
      });
    }
    if (strandedOpacityZero > 0) {
      warnings.push({
        law: "Law 15 (Motion never owns visibility)",
        severity: "high",
        message: `${strandedOpacityZero} main/section/article container(s) stranded at opacity: 0 after page settle.`,
      });
    }

    // 6. Icon optical craft sweep (Law 12 — Cursor / Minor Adventures standard)
    const iconSvgs = Array.from(document.querySelectorAll("svg")).filter((svg) => {
      if (!isVisible(svg)) return false;
      const r = svg.getBoundingClientRect();
      return r.width <= 48 && r.height <= 48 && r.width >= 8 && r.height >= 8;
    });
    let overscaled16pxIcons = 0;
    let distortedIcons = 0;
    for (const svg of iconSvgs) {
      const r = svg.getBoundingClientRect();
      const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
      if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
        if (vb[2] <= 16 && vb[3] <= 16 && Math.max(r.width, r.height) >= 22) {
          overscaled16pxIcons++;
        }
        const vbRatio = vb[2] / vb[3];
        const domRatio = r.width / r.height;
        if (Math.abs(vbRatio - domRatio) / vbRatio > 0.15) {
          distortedIcons++;
        }
      }
    }
    if (overscaled16pxIcons > 0) {
      warnings.push({
        law: "Law 12 (Optical icon sizing)",
        severity: "moderate",
        message: `${overscaled16pxIcons} 16px-grid SVG icon(s) rendered at >= 22px; switch to 24px optical grid (1.5px stroke).`,
      });
    }
    if (distortedIcons > 0) {
      warnings.push({
        law: "Law 12 (Icon aspect ratio)",
        severity: "moderate",
        message: `${distortedIcons} SVG icon(s) rendered with distorted aspect ratio (add shrink-0 / matching width & height).`,
      });
    }

    return {
      overflowPx,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      bodyFontFamily,
      loadedFonts,
      warnings,
    };
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.url) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }

  const pwDep = resolveDependency("playwright") || resolveDependency("playwright-core");
  const axeDep = resolveDependency("axe-core");

  if (!pwDep || !axeDep) {
    console.error("Missing required dependencies for visual-audit.mjs.");
    if (!pwDep) console.error("  - playwright (or playwright-core) not found");
    if (!axeDep) console.error("  - axe-core not found");
    console.error("Run `./setup` in craft-stack (or `npm install playwright axe-core` in ~/.craft-stack).");
    process.exit(2);
  }

  const { chromium } = pwDep.mod;
  const axeScriptPath = path.join(path.dirname(axeDep.resolvedPath), "axe.min.js");
  const resolvedAxePath = fs.existsSync(axeScriptPath) ? axeScriptPath : axeDep.resolvedPath;

  fs.mkdirSync(opts.out, { recursive: true });

  const browser = await launchBrowser(chromium);
  const runs = [];
  let blockingFailureCount = 0;
  let warningCount = 0;

  try {
    for (const route of opts.routes) {
      const targetUrl = buildTargetUrl(opts.url, route);
      const routeSlug = slugifyRoute(route);

      for (const theme of opts.themes) {
        for (const vp of opts.viewports) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            colorScheme: theme,
            reducedMotion: "no-preference",
          });
          const page = await context.newPage();

          const consoleErrors = [];
          const failedRequests = [];
          page.on("console", (msg) => {
            if (msg.type() === "error") consoleErrors.push(msg.text());
          });
          page.on("pageerror", (err) => {
            consoleErrors.push(err.message);
          });
          page.on("response", (res) => {
            if (res.status() >= 400) {
              failedRequests.push({ status: res.status(), url: res.url() });
            }
          });

          await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 30000 });

          // Synchronize data-theme and .dark class so apps using either convention switch cleanly
          await page.evaluate((t) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.classList.toggle("dark", t === "dark");
            document.documentElement.style.colorScheme = t;
          }, theme);

          if (opts.waitMs > 0) {
            await page.waitForTimeout(opts.waitMs);
          }

          const screenshotName = `${routeSlug}_${theme}_${vp.width}x${vp.height}.png`;
          const screenshotPath = path.join(opts.out, screenshotName);
          await page.screenshot({ path: screenshotPath, fullPage: true });

          // Inject axe-core & run WCAG 2.1 AA audit
          await page.addScriptTag({ path: resolvedAxePath });
          const axeResults = await page.evaluate(async () => {
            return window.axe.run(document, {
              runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
            });
          });

          const violations = axeResults.violations.map((v) => ({
            id: v.id,
            impact: v.impact || "minor",
            help: v.help,
            helpUrl: v.helpUrl,
            nodes: v.nodes.slice(0, 5).map((n) => ({
              target: n.target,
              failureSummary: n.failureSummary,
            })),
          }));

          const blockingAxe = violations.filter((v) =>
            ["critical", "serious"].includes(v.impact),
          );
          const nonBlockingAxe = violations.filter(
            (v) => !["critical", "serious"].includes(v.impact),
          );

          const heuristics = await runCraftHeuristics(page);

          // Optional reduced-motion visibility check on first viewport per theme
          let reducedMotionCheck = null;
          if (opts.reducedMotion && vp === opts.viewports[0]) {
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.waitForTimeout(100);
            const rmHeuristics = await runCraftHeuristics(page);
            reducedMotionCheck = {
              strandedOpacityZero: rmHeuristics.warnings.some((w) =>
                w.message.includes("opacity: 0"),
              ),
              overflowPx: rmHeuristics.overflowPx,
            };
          }

          const runBlocking =
            blockingAxe.length +
            (heuristics.overflowPx > 0 ? 1 : 0) +
            consoleErrors.length +
            (reducedMotionCheck?.strandedOpacityZero ? 1 : 0);

          const runWarnings = nonBlockingAxe.length + heuristics.warnings.length;
          blockingFailureCount += runBlocking;
          warningCount += runWarnings;

          runs.push({
            route,
            url: targetUrl,
            theme,
            viewport: `${vp.width}x${vp.height}`,
            screenshot: screenshotPath,
            passed: opts.strict ? runBlocking === 0 && runWarnings === 0 : runBlocking === 0,
            overflowPx: heuristics.overflowPx,
            bodyFontFamily: heuristics.bodyFontFamily,
            loadedFonts: heuristics.loadedFonts,
            consoleErrors,
            failedRequests,
            axe: {
              blocking: blockingAxe,
              other: nonBlockingAxe,
            },
            craftWarnings: heuristics.warnings,
            reducedMotionCheck,
          });

          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl: opts.url,
    totalRuns: runs.length,
    passedRuns: runs.filter((r) => r.passed).length,
    blockingFailures: blockingFailureCount,
    warnings: warningCount,
    strictMode: opts.strict,
    outputDir: opts.out,
    runs,
  };

  const reportPath = path.join(opts.out, "report.json");
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));

  console.log("\ncraft-stack visual audit summary");
  console.log("─".repeat(72));
  for (const r of runs) {
    const status = r.passed ? "PASS" : "FAIL";
    const axeSummary = `axe:${r.axe.blocking.length}blk/${r.axe.other.length}mod`;
    const ovf = r.overflowPx > 0 ? `overflow:${r.overflowPx}px` : "overflow:0";
    const err = `console:${r.consoleErrors.length}`;
    const warn = `craftWarn:${r.craftWarnings.length}`;
    console.log(
      `[${status}] ${r.route} | ${r.theme.padEnd(5)} | ${r.viewport.padEnd(9)} | ${axeSummary.padEnd(14)} | ${ovf.padEnd(11)} | ${err} | ${warn}`,
    );
  }
  console.log("─".repeat(72));
  console.log(`Report:      ${reportPath}`);
  console.log(`Screenshots: ${opts.out}`);
  console.log(
    `Result:      ${summary.passedRuns}/${summary.totalRuns} passed (blocking=${blockingFailureCount}, warnings=${warningCount})`,
  );

  const shouldFail = opts.strict
    ? blockingFailureCount > 0 || warningCount > 0
    : blockingFailureCount > 0;
  process.exit(shouldFail ? 1 : 0);
}

main().catch((err) => {
  console.error("visual-audit failed:", err);
  process.exit(1);
});
