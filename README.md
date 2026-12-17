# json-cleanup-sprint

[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/alpha-hit/json-cleanup-sprint/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/alpha-hit/json-cleanup-sprint/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

One Node.js 22 program (standard library only) that reads a JSON array of
objects from stdin, keeps the **first** record for each safe-integer `id`,
sorts the survivors by ascending **numeric** `id` (negatives handled
numerically, exact at the safe-integer extremes), and writes the resulting
JSON array to stdout with every field of each surviving record preserved.

How it stays correct and fast:

- **First wins by construction** — one pass over the input; a record is
  collected only the first time its `id` is seen, so a later duplicate
  carrying different data can never replace the original.
- **One hash lookup per record** — the `Set` of kept ids grows exactly when
  a record is a first occurrence, so dedupe is O(n) average with no
  separate `has` + `add` pair.
- **Exact numeric order** — ids are compared relationally (`<` / `>`),
  never by subtraction, so ordering stays exact even between
  `-9007199254740991` and `9007199254740991`, and `-0`/`0` count as one id.
- **Every field preserved** — surviving objects are emitted exactly as
  parsed, never rebuilt, so nested objects, arrays, `null`s and unicode
  all survive untouched.
- **Empty in, empty out** — `[]` yields `[]`; empty or whitespace-only
  stdin and a leading byte-order mark are also answered with `[]`
  instead of a crash.

## Run it

```sh
echo '[{"id":10,"v":"ten"},{"id":-2,"v":"neg"},{"id":10,"v":"dupe"}]' | node main.ts
# [{"id":-2,"v":"neg"},{"id":10,"v":"ten"}]
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88) · MIT licensed</sub>
