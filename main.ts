// Sell Sunscreen to a Vampire — entry for make.fun.
//
// The pitch sells a daytime life, not sun protection. After six centuries
// of takeout (blood, delivered) and blackout curtains, one dab of absurdly
// strong SPF 5000 buys the vampire a seat at brunch in direct sunlight —
// and the punchline lands on the one thing he cannot fake: a pulse. No
// coffin, mirror or garlic joke; the fresh angle is brunch, mimosas, and
// the ordinary daytime life he has been missing for 600 years.
//
// This program checks the line against the sealed gate (1..199 UTF-8
// characters, not only whitespace, a single line, a single sentence) and
// against the judge's first test — the sunscreen and the vampire must both
// be unmistakable in it. It then writes the line to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), reads it back,
// and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "After 600 years of takeout and blackout curtains, one dab of SPF 5000 puts you at brunch in direct sunlight, ordering mimosas like a man with a pulse.";

// The sealed gate from the competition kit.
const GATE = { MIN_CHARS: 1, MAX_CHARS: 199 } as const;

// Words that make the sunscreen unmistakable, and words that make the
// vampire unmistakable. The judge puts any line that sells sunscreen to a
// vampire ahead of one that does not, so the line must carry both.
const SUNSCREEN_MARKERS = ["SPF", "sunscreen", "sunblock", "sun cream"];
const VAMPIRE_MARKERS = [
  "vampire",
  "pulse",
  "blackout",
  "coffin",
  "fang",
  "undead",
];

function charCount(text: string): number {
  return Array.from(text).length;
}

function hasAny(text: string, markers: readonly string[]): boolean {
  const lower = text.toLowerCase();
  return markers.some((m) => lower.includes(m.toLowerCase()));
}

// Collect every problem with the line instead of failing on the first one,
// so a bad line reports all of its faults at once.
function problems(text: string): string[] {
  const found: string[] = [];
  const n = charCount(text);
  if (n < GATE.MIN_CHARS || n > GATE.MAX_CHARS) {
    found.push(`length ${n} is outside ${GATE.MIN_CHARS}..${GATE.MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    found.push("line is only whitespace");
  }
  if (text !== text.trim()) {
    found.push("line has leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    found.push("line spans more than one line");
  }
  const stops = text.match(/[.!?]/g) ?? [];
  if (stops.length !== 1 || !/[.!?]$/.test(text)) {
    found.push("line is not exactly one sentence");
  }
  if (!hasAny(text, SUNSCREEN_MARKERS)) {
    found.push("no sunscreen in the line");
  }
  if (!hasAny(text, VAMPIRE_MARKERS)) {
    found.push("no vampire in the line");
  }
  return found;
}

function main(): void {
  const faults = problems(ENTRY);
  if (faults.length > 0) {
    throw new Error(`entry rejected: ${faults.join("; ")}`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  if (problems(back).length > 0) {
    throw new Error("written entry fails the gate on re-read");
  }
  console.log(`entry ok: ${charCount(ENTRY)} chars -> ${outPath}`);
}

main();
