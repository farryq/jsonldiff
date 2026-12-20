import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDemo, diffJsonl, formatMarkdown, formatText, parseJsonl } from "./diff.js";

const VERSION = "0.1.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`jsonldiff v${VERSION} — Keyed JSONL diff CLI for eval datasets & logs

Usage:
  jsonldiff <before.jsonl> <after.jsonl> [--key id] [--format text|json|markdown] [--ci]
  jsonldiff --demo [--format text|json|markdown] [--ci]`);
    return;
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    return;
  }

  const getFlag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const key = getFlag("--key") ?? "id";
  const format = args.includes("--markdown") ? "markdown" : getFlag("--format") ?? "text";
  const ci = args.includes("--ci");

  let report;
  if (args.includes("--demo")) {
    const d = createDemo();
    report = diffJsonl(d.before, d.after, key, "before.jsonl", "after.jsonl");
  } else {
    const positional = args.filter(
      (a, i) => !a.startsWith("-") && args[i - 1] !== "--key" && args[i - 1] !== "--format"
    );
    if (positional.length !== 2) {
      console.error("Error: expected two files: jsonldiff <before.jsonl> <after.jsonl> (or --demo).");
      process.exit(2);
    }
    const [bArg, aArg] = positional;
    try {
      const before = parseJsonl(readFileSync(resolve(bArg), "utf8"));
      const after = parseJsonl(readFileSync(resolve(aArg), "utf8"));
      report = diffJsonl(before, after, key, bArg, aArg);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(2);
    }
  }

  if (format === "json") console.log(JSON.stringify(report, null, 2));
  else if (format === "markdown") console.log(formatMarkdown(report));
  else console.log(formatText(report));

  if (ci && report.diffs.length > 0) process.exit(1);
}

main();
