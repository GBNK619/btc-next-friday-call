import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "BTC closes Friday at $48,180: thin weekend liquidity and short covering into Friday options expiry keep bids stacked above spot.";

const MIN_CHARS = 1;
const MAX_CHARS = 160;

function countCodePoints(text: string): number {
  return Array.from(text).length;
}

function countDollarAmounts(line: string): number {
  const matches = line.match(/\$\d{1,3}(?:,\d{3})*(?:\.\d+)?/g);
  return matches === null ? 0 : matches.length;
}

function validateEntryLine(line: string): void {
  const length = countCodePoints(line);
  if (length < MIN_CHARS || length > MAX_CHARS) {
    throw new Error(
      `Entry line must be ${MIN_CHARS}-${MAX_CHARS} characters; got ${length}.`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry line must not contain a newline.");
  }
  if (line !== line.trim()) {
    throw new Error("Entry line must not have leading or trailing whitespace.");
  }
  const dollarAmounts = countDollarAmounts(line);
  if (dollarAmounts !== 1) {
    throw new Error(
      `Entry line must contain exactly one dollar amount; got ${dollarAmounts}.`,
    );
  }
  if (!line.startsWith("BTC closes Friday at $")) {
    throw new Error("Entry line must open with the Friday BTC price call.");
  }
  if (!line.endsWith(".")) {
    throw new Error("Entry line must end with a full stop.");
  }
}

async function main(): Promise<void> {
  validateEntryLine(ENTRY_LINE);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  await mkdir(outputDir, { recursive: true });

  const outputPath = join(outputDir, "entry.txt");
  await writeFile(outputPath, ENTRY_LINE, "utf8");
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
const modulePath = fileURLToPath(import.meta.url);

if (invokedPath === modulePath) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}

export { ENTRY_LINE, countCodePoints, validateEntryLine };
