import { describe, expect, it } from "vitest";
import { diffJsonl } from "../src/index.js";

describe("jsonldiff v0.2.0", () => {
  it("ignores volatile fields via ignoreFields", () => {
    const r = diffJsonl(
      [{ id: "1", score: 0.9, latency_ms: 100 }],
      [{ id: "1", score: 0.9, latency_ms: 250 }],
      "id",
      "a.jsonl",
      "b.jsonl",
      ["latency_ms"]
    );
    expect(r.summary.changed).toBe(0);
    expect(r.summary.unchanged).toBe(1);
  });
});
