export type Row = Record<string, unknown>;

export interface FieldDiff {
  field: string;
  before: unknown;
  after: unknown;
}

export interface RowDiff {
  id: string;
  status: "added" | "removed" | "changed";
  changes?: FieldDiff[];
}

export interface JsonlDiffReport {
  beforeLabel: string;
  afterLabel: string;
  key: string;
  summary: {
    rowsBefore: number;
    rowsAfter: number;
    added: number;
    removed: number;
    changed: number;
    unchanged: number;
  };
  diffs: RowDiff[];
}

function stable(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  const rec = v as Record<string, unknown>;
  return `{${Object.keys(rec)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${stable(rec[k])}`)
    .join(",")}}`;
}

export function parseJsonl(raw: string): Row[] {
  return raw
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((l) => JSON.parse(l) as Row);
}

export function diffJsonl(
  beforeRows: Row[],
  afterRows: Row[],
  key = "id",
  beforeLabel = "before.jsonl",
  afterLabel = "after.jsonl",
  ignoreFields: string[] = []
): JsonlDiffReport {
  const ignore = new Set(ignoreFields.map((s) => s.trim()).filter(Boolean));
  const bMap = new Map<string, Row>();
  const aMap = new Map<string, Row>();

  beforeRows.forEach((r, idx) => bMap.set(String(r[key] ?? `#${idx}`), r));
  afterRows.forEach((r, idx) => aMap.set(String(r[key] ?? `#${idx}`), r));

  const allKeys = [...new Set([...bMap.keys(), ...aMap.keys()])].sort();
  const diffs: RowDiff[] = [];
  let added = 0, removed = 0, changed = 0, unchanged = 0;

  for (const id of allKeys) {
    const br = bMap.get(id);
    const ar = aMap.get(id);
    if (!br && ar) {
      added++;
      diffs.push({ id, status: "added" });
      continue;
    }
    if (br && !ar) {
      removed++;
      diffs.push({ id, status: "removed" });
      continue;
    }
    if (!br || !ar) continue;

    const fields = [...new Set([...Object.keys(br), ...Object.keys(ar)])].filter((f) => !ignore.has(f)).sort();
    const changes: FieldDiff[] = [];
    for (const field of fields) {
      if (stable(br[field]) !== stable(ar[field])) {
        changes.push({ field, before: br[field], after: ar[field] });
      }
    }
    if (changes.length > 0) {
      changed++;
      diffs.push({ id, status: "changed", changes });
    } else {
      unchanged++;
    }
  }

  return {
    beforeLabel,
    afterLabel,
    key,
    summary: {
      rowsBefore: beforeRows.length,
      rowsAfter: afterRows.length,
      added,
      removed,
      changed,
      unchanged,
    },
    diffs,
  };
}

export function createDemo(): { before: Row[]; after: Row[] } {
  return {
    before: [
      { id: "q1", score: 0.9, label: "pass" },
      { id: "q2", score: 0.8, label: "pass" },
      { id: "q3", score: 0.4, label: "fail" },
    ],
    after: [
      { id: "q1", score: 0.9, label: "pass" },
      { id: "q2", score: 0.5, label: "fail" },
      { id: "q4", score: 1.0, label: "pass" },
    ],
  };
}

export function formatText(r: JsonlDiffReport): string {
  const s = r.summary;
  const lines = [
    `jsonldiff (key="${r.key}"): ${r.beforeLabel} -> ${r.afterLabel}`,
    `Rows: ${s.rowsBefore} -> ${s.rowsAfter} | Added: ${s.added} | Removed: ${s.removed} | Changed: ${s.changed} | Unchanged: ${s.unchanged}`,
  ];
  for (const d of r.diffs) {
    if (d.status === "added") lines.push(`  [+] ${d.id}`);
    else if (d.status === "removed") lines.push(`  [-] ${d.id}`);
    else {
      const detail = (d.changes ?? []).map((c) => `${c.field}: ${JSON.stringify(c.before)} -> ${JSON.stringify(c.after)}`).join(", ");
      lines.push(`  [~] ${d.id}: ${detail}`);
    }
  }
  return lines.join("\n");
}

export function formatMarkdown(r: JsonlDiffReport): string {
  const s = r.summary;
  const lines = [
    `## jsonldiff Report: \`${r.beforeLabel}\` → \`${r.afterLabel}\``,
    "",
    `| Rows Before | Rows After | Added | Removed | Changed | Unchanged |`,
    `| ---: | ---: | ---: | ---: | ---: | ---: |`,
    `| ${s.rowsBefore} | ${s.rowsAfter} | ${s.added} | ${s.removed} | ${s.changed} | ${s.unchanged} |`,
  ];
  if (r.diffs.length > 0) {
    lines.push("", "| ID | Status | Changes |", "| :--- | :---: | :--- |");
    for (const d of r.diffs) {
      const detail =
        d.status === "changed"
          ? (d.changes ?? []).map((c) => `\`${c.field}\`: ${JSON.stringify(c.before)} → ${JSON.stringify(c.after)}`).join("; ")
          : "—";
      lines.push(`| \`${d.id}\` | ${d.status} | ${detail.replace(/\|/g, "\\|")} |`);
    }
  }
  return lines.join("\n");
}
