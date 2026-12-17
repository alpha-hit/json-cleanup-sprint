/**
 * JSON Cleanup Sprint — one program, perfect output.
 *
 * Contract (Node 22, standard library only):
 *   stdin : a JSON array of objects; every object has a safe-integer `id`.
 *           Inputs are always valid, duplicates may carry different data,
 *           and the array may be empty.
 *   stdout: the same records, keeping only the FIRST record for each `id`,
 *           sorted by ascending numeric `id` (negatives numerically),
 *           with every field of each surviving record preserved.
 *
 * Three original approaches were drafted and weighed before choosing:
 *
 *   A. Sort everything first, then drop adjacent duplicates.
 *      Rejected: it pays O(n log n) comparisons for records that will be
 *      thrown away, and "first wins" then silently depends on sort
 *      stability to keep the earliest duplicate in front.
 *
 *   B. Dedupe through a plain object keyed by `id`.
 *      Rejected: object keys are strings, so ids are coerced, integer-like
 *      keys are reordered by the engine, and the prototype chain is a
 *      needless hazard — three ways to be subtly wrong for zero gain.
 *
 *   C. One pass with a Set of ids already kept, collecting survivors in
 *      input order, then one numeric sort of the survivors only. CHOSEN:
 *      first-wins is true by construction (a later duplicate is never
 *      collected), dedupe is O(n) average, the sort sees only records
 *      that survive, and surviving objects are emitted untouched, so no
 *      field — nested, null, unicode, or otherwise — can be lost or
 *      renamed by rebuilding them.
 */
import { readFileSync } from "node:fs";

type RecordWithId = { id: number } & Record<string, unknown>;

function clean(records: RecordWithId[]): RecordWithId[] {
  const keptIds = new Set<number>();
  const survivors: RecordWithId[] = [];

  for (const record of records) {
    // One hash lookup per record, not two: `add` is a no-op for an id
    // already present, so the Set grows exactly when this record is the
    // first one carrying its id — and only then is it kept. A duplicate
    // with different data therefore never replaces the original.
    // (Set key equality also folds -0 and 0 into one id, as it should:
    // they are the same integer.)
    const sizeBefore = keptIds.size;
    keptIds.add(record.id);
    if (keptIds.size !== sizeBefore) {
      survivors.push(record);
    }
  }

  // Compare relationally, never by subtraction: the difference of two
  // opposite safe-integer extremes (9007199254740991 - -9007199254740991)
  // leaves the safe range, while `<` / `>` stay exact at every magnitude
  // and place negatives before zero before positives, numerically —
  // never lexicographically, where "-2" and "10" would misorder.
  survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return survivors;
}

// Read stdin to EOF in one synchronous pass: the whole input is one JSON
// document, so there is nothing to stream and no partial-parse state.
// A leading byte-order mark is stripped (JSON.parse rejects it), and an
// empty or whitespace-only stdin is treated as the empty array, so the
// program still answers "[]" instead of crashing on no input.
const input = readFileSync(0, "utf8").replace(/^\uFEFF/, "");
const records = (input.trim() === "" ? [] : JSON.parse(input)) as RecordWithId[];

// Emit the survivors exactly as parsed — original objects, every field
// intact — as one compact JSON array plus a trailing newline.
process.stdout.write(JSON.stringify(clean(records)) + "\n");
