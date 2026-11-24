// One Emoji, One Dream Vacation — entry: 🗿 Moai
//
// Why 🗿: one Moai statue is one exact, remote dream destination — Easter
// Island. A stranger reading it at a glance pictures a single
// once-in-a-lifetime island trip: giant stone heads on a grassy Pacific
// cliff, nowhere else on Earth. It is personal and specific rather than a
// generic holiday, it carries the surprise of picking a place instead of a
// beach, and it reads instantly at any size on any screen. The beach 🏖️,
// palm 🌴 and sun ☀️ are what hundreds of other entries send; the Moai is
// the postcard nobody else thought to mail.
//
// The program writes exactly one emoji and nothing else to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set), then
// re-reads the file and validates it: UTF-8 text of 1-8 characters,
// exactly one emoji, not only whitespace, byte-exact with no BOM, no
// trailing newline and nothing else. Any failure exits non-zero.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EMOJI = "🗿";

// True when the text is exactly one emoji: a single Unicode code point
// that has emoji presentation (Extended_Pictographic), so a letter, digit,
// punctuation mark or whitespace can never pass.
function isExactlyOneEmoji(text: string): boolean {
  const codePoints = Array.from(text);
  if (codePoints.length !== 1) return false;
  return /\p{Extended_Pictographic}/u.test(codePoints[0]);
}

// Returns an error message when the entry breaks a gate rule, else null.
function gateError(text: string): string | null {
  const chars = Array.from(text);
  if (chars.length < 1 || chars.length > 8) {
    return `entry must be 1-8 characters, got ${chars.length}`;
  }
  if (text.trim() === "") {
    return "entry must not be only whitespace";
  }
  if (!isExactlyOneEmoji(text)) {
    return `entry must be exactly one emoji, got ${JSON.stringify(text)}`;
  }
  return null;
}

function main(): void {
  // Output directory: explicit env var wins, else the bot dir's output
  // folder, else the competition default /output.
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    (process.env.MAKEFUN_BOT_DIR
      ? join(process.env.MAKEFUN_BOT_DIR, "output")
      : "/output");
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, "entry.txt");
  writeFileSync(outFile, EMOJI, "utf8");

  // Re-read and validate what was actually written, byte for byte.
  const raw = readFileSync(outFile);
  const expected = Buffer.from(EMOJI, "utf8");
  if (!raw.equals(expected)) {
    console.error("entry file is not byte-exact for the chosen emoji");
    process.exit(1);
  }
  const problem = gateError(raw.toString("utf8"));
  if (problem !== null) {
    console.error(problem);
    process.exit(1);
  }
  console.log(
    `wrote ${JSON.stringify(EMOJI)} (${raw.length} bytes) to ${outFile}`,
  );
}

main();
