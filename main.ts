// Bitcoin Prediction — Price Tomorrow (make.fun micro entry).
// Writes one short BTC price forecast for the close of 6 December 2026
// to $OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node 22, stdlib only. Deterministic: the same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// Forecast grounded in the live market at build time (3 Dec 2026 ~22:50 WIB):
// BTC $54,340, down 8.7% in 24h, 24h range $50,923-$60,003.
const ENTRY_TEXT =
  "Bitcoin closes December 6 at $55,500. It fell 8.7% in a day to $50,923, " +
  "then buyers stepped in and reclaimed $54,000; an oversold bounce " +
  "retracing half that $9,080 slide lands at $55,500. Wrong if it closes " +
  "below $50,923 — then $48,000 is next.";

const GATE_MIN = 1;
const GATE_MAX = 280;

function main(): void {
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  // Never delete the output directory itself; only write our file into it.
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY_TEXT, "utf8");

  // Re-read and verify the gate before exiting.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY_TEXT) {
    throw new Error("entry.txt differs from the forecast text");
  }
  if (back.length < GATE_MIN || back.length > GATE_MAX) {
    throw new Error(`entry length ${back.length} outside ${GATE_MIN}-${GATE_MAX}`);
  }
  if (back.trim().length === 0) {
    throw new Error("entry.txt is only whitespace");
  }
  if (!back.includes("December 6") || !back.includes("$55,500")) {
    throw new Error("entry is missing its date or its price call");
  }
  // No trailing newline: the gate counts every byte, so the file must end
  // on the final full stop, and the headline price must be the same number
  // the reasoning chain lands on (mentioned twice, never a different one).
  if (back.endsWith("\n")) {
    throw new Error("entry.txt must not end with a newline");
  }
  const priceMentions = (back.match(/\$55,500/g) ?? []).length;
  if (priceMentions !== 2) {
    throw new Error(`expected the $55,500 call twice, found ${priceMentions}`);
  }
  if (!back.includes("$50,923")) {
    throw new Error("entry is missing its invalidation level");
  }
  // Ground the reasoning chain in the market numbers it cites: the 24h
  // range was $50,923-$60,003, a $9,080 slide, and half of that slide
  // retraced from the low is $55,463 — the $55,500 call sits within $100
  // of it, so the number follows from the reasoning instead of from vibes.
  const slide = 60003 - 50923;
  const halfRetrace = 50923 + slide / 2;
  if (slide !== 9080 || Math.abs(halfRetrace - 55500) > 100) {
    throw new Error(`retrace arithmetic does not support the $55,500 call (half-retrace ${halfRetrace})`);
  }
  const bytes = Buffer.byteLength(back, "utf8");
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote ${outPath}: ${back.length} chars, ${bytes} bytes, sha256 ${sha}`);
}

main();
