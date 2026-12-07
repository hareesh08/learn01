/**
 * Verify WCAG AA contrast (>= 4.5:1) for every accent token against --bg
 * in both light (:root) and dark (.dark) themes defined in frontend/src/styles/tokens.css.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tokensPath = path.resolve(__dirname, "../frontend/src/styles/tokens.css");

if (!fs.existsSync(tokensPath)) {
  console.log("tokens.css not found yet; skipping contrast check.");
  process.exit(0);
}

const css = fs.readFileSync(tokensPath, "utf8");

function parseBlock(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`));
  if (!match) return {};
  const cleaned = match[1].replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = {};
  for (const line of cleaned.split(";")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key.startsWith("--")) vars[key] = val;
  }
  return vars;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    return clean.split("").map((c) => parseInt(c + c, 16));
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function luminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hexA, hexB) {
  const l1 = luminance(hexToRgb(hexA));
  const l2 = luminance(hexToRgb(hexB));
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const ACCENTS = [
  "--accent-yellow",
  "--accent-red",
  "--accent-green",
  "--accent-blue",
  "--accent-purple",
  "--accent-orange",
];

let failed = false;
for (const [label, selector] of [
  ["light", ":root"],
  ["dark", ".dark"],
]) {
  const vars = parseBlock(selector);
  const bg = vars["--bg"];
  if (!bg || !bg.startsWith("#")) {
    console.error(`Missing hex --bg in ${label} (${selector})`);
    failed = true;
    continue;
  }
  for (const token of ACCENTS) {
    const val = vars[token];
    if (!val || !val.startsWith("#")) {
      console.error(`Missing hex ${token} in ${label}`);
      failed = true;
      continue;
    }
    const ratio = contrastRatio(val, bg);
    if (ratio < 4.5) {
      console.error(`FAIL [${label}] ${token} (${val}) vs ${bg}: ${ratio.toFixed(2)}:1 < 4.5:1`);
      failed = true;
    } else {
      console.log(`PASS [${label}] ${token} (${val}) vs ${bg}: ${ratio.toFixed(2)}:1`);
    }
  }
}

process.exit(failed ? 1 : 0);
