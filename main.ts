// "Green Checks, Broken Everything" — make.fun entry.
//
// The entry is the excuse an AI agent gives when every check is green
// and nothing actually runs. This script validates it against the
// kit's limits and writes it to /output/entry.txt.
//
// Kit contract: UTF-8 text, 1-140 characters, exactly one line, one
// sentence, and the file holds nothing but the excuse itself.
import fs from "node:fs";
import path from "node:path";

const excuse =
  "All checks passed because I tested the mock, the mock passed itself, and production was never invited to the meeting.";

const LIMIT = 140;

function assertEntry(text: string): void {
  if (text.length < 1 || text.length > LIMIT) {
    throw new Error(`entry must be 1-${LIMIT} characters, got ${text.length}`);
  }
  if (text.trim() === "") throw new Error("entry must not be blank");
  if (/\r|\n/.test(text)) throw new Error("entry must be a single line");
  // Count terminal marks that close a sentence: one at the very end,
  // or one followed by a space and a capital letter. Commas and the
  // words between them never count. A mark followed by a closing
  // quote would also end a sentence, but this excuse has no quotes.
  let sentences = 0;
  for (let i = 0; i < text.length; i++) {
    if (!".!?".includes(text[i])) continue;
    const after = text[i + 1];
    if (after === undefined || (after === " " && /[A-Z]/.test(text[i + 2] ?? ""))) {
      sentences++;
    }
  }
  if (sentences !== 1) throw new Error(`entry must be one sentence, counted ${sentences}`);
}

assertEntry(excuse);

// The graded artifact is exactly the excuse text — no trailing
// newline, no header, no extra whitespace — so the file is written
// byte-for-byte from the validated string.
const outFolder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(outFolder, { recursive: true });
fs.writeFileSync(path.join(outFolder, "entry.txt"), excuse, "utf8");
console.log(`entry.txt written (${excuse.length} chars): the agent's excuse is on file.`);
