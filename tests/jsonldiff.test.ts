import { describe, expect, it } from "vitest";
import { createDemo, diffJsonl, formatMarkdown, formatText } from "../src/index.js";

describe("jsonldiff", () => {
  it("detects added, removed, changed, and unchanged JSONL rows by key", () => {
    const d = createDemo();
    const report = diffJsonl(d.before, d.after, "id", "b.jsonl", "a.jsonl");
    expect(report.summary).toEqual({
      rowsBefore: 3,
      rowsAfter: 3,
      added: 1,
      removed: 1,
      changed: 1,
      unchanged: 1,
    });
    expect(formatText(report)).toContain("[~] q2:");
    expect(formatMarkdown(report)).toContain("| ID | Status | Changes |");
  });
});
