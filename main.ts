// Sell Sunscreen to a Vampire — entry for make.fun.
// The entry is one single line that sells sunscreen to a vampire. The pitch
// does not sell sun protection; it sells a daytime life. After six centuries
// of takeout (blood, delivered) and blackout curtains, one dab of absurdly
// strong SPF 5000 buys the vampire a seat at brunch in direct sunlight —
// and the punchline lands on the one thing he cannot fake: a pulse.
//
// This program validates the line against the sealed gate (1..199 UTF-8
// characters, not only whitespace, a single line), writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then reads it
// back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "After 600 years of takeout and blackout curtains, one dab of SPF 5000 puts you at brunch in direct sunlight, ordering mimosas like a man with a pulse.";

// The sealed gate from the competition kit: 1 to 199 characters.
const MAX_CHARS = 199;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  console.log(`wrote ${[...ENTRY].length} characters to ${outPath}`);
}

main();
