import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createDemo, diffJsonl, formatMarkdown, formatText, parseJsonl } from "./diff.js";

const VERSION = "0.2.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`jsonldiff v${VERSION} — Keyed JSONL diff CLI for eval datasets & logs

Usage:
  jsonldiff <before.jsonl> <after.jsonl> [--key id] [--ignore-fields ts,latency_ms] [--format text|json|markdown] [--out file] [--ci]
  jsonldiff --demo [--ignore-fields ts] [--format text|json|markdown] [--ci]`);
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
  const ignoreFields = (getFlag("--ignore-fields") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const outFile = getFlag("--out");
  const ci = args.includes("--ci");

  let report;
  if (args.includes("--demo")) {
    const d = createDemo();
    report = diffJsonl(d.before, d.after, key, "before.jsonl", "after.jsonl", ignoreFields);
  } else {
    const valuedFlags = new Set(["--key", "--format", "--ignore-fields", "--out"]);
    const positional = args.filter((a, i) => !a.startsWith("-") && !valuedFlags.has(args[i - 1] ?? ""));
    if (positional.length !== 2) {
      console.error("Error: expected two files: jsonldiff <before.jsonl> <after.jsonl> (or --demo).");
      process.exit(2);
    }
    const [bArg, aArg] = positional;
    try {
      const before = parseJsonl(readFileSync(resolve(bArg), "utf8"));
      const after = parseJsonl(readFileSync(resolve(aArg), "utf8"));
      report = diffJsonl(before, after, key, bArg, aArg, ignoreFields);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(2);
    }
  }

  const output = format === "json" ? JSON.stringify(report, null, 2) : format === "markdown" ? formatMarkdown(report) : formatText(report);
  if (outFile) writeFileSync(resolve(outFile), output + "\n", "utf8");
  else console.log(output);

  if (ci && report.diffs.length > 0) process.exit(1);
}

main();
