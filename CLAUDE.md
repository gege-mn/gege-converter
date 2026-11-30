# gege-converter

`@gege-mn/gege-converter` — Mongolian Cyrillic → traditional Mongolian script
(Mongol bichig). **Unicode correctness is the whole differentiator.** An
algorithm with dictionaries, **not a model**: pure TypeScript + data tables, no
third-party runtime dependencies. Eight pipeline stages, one per file in `src/`;
only stage 7 (ranking) is statistical.

<!-- Maintainer note: block-level HTML comments are stripped before this file
     reaches Claude's context. Keep this file near 60 lines; detail goes in
     docs/ and .claude/rules/ (path-scoped, loads only when matching files are
     read). Link with plain backticked paths, never @imports. -->

## Commands

`pnpm run build` · `pnpm run typecheck` · `pnpm run test` · `pnpm run lint` — all
four must pass before anything is called done. `pnpm run status` prints where
the converter stands; `node scripts/eval.mjs` and `node scripts/eval-corpus.mjs`
are the two scores. Quote a number from a command, never from memory, and name
the script that produced it.

## Rules that hold in every session

- **Never publish.** The registry needs an OTP an agent cannot supply. You may
  bump the version, write the CHANGELOG, run the four commands, confirm
  `pnpm pack --dry-run` ships the right files, then stop and report it ready.
- **Grade in SCRIPT, never in romanization**: `toScript(a) === toScript(b)`.
  γ/g and q/k are one letter.
- **Exclude the `toli` tier by name, never by `!== 'guess'`** when asking "do
  we already have a real reading". Why: `docs/rulings.md`.
- **Authority:** `test/rulings.test.ts` (a reader's verdicts — do not
  re-litigate), then the 2026 national rule (mongol-bichig
  `skills/mongol-bichig/references/national-rule.md`) where it speaks — never
  on encoding — then everything else.
- **The parallel corpus is private; this package is not.** Reader-written
  sentences live outside this repo (`../gege-corpus`, `$GEGE_CORPUS`,
  `--corpus PATH`). Word pairs, rules and counts may ship; sentences and
  fixtures built from them never do. gege-prism must never become a dependency.
- **Naming the outside world:** encodings and converters may be named as
  technical artifacts (Tungaamal, Menksoft PUA, Saiyin). Company names, service
  domains, endpoints and anything reading as credit never appear.
- Script facts and suffix corrections belong in ~/Projects/mongol-bichig, not
  here. Siblings: `docs/architecture.md`.

Per-area rules in `.claude/rules/` load automatically when you touch the files
they cover — invisible characters, data rows, and the reader review loop.

## Docs

Read on demand, not by default.

- `docs/architecture.md` — changing a pipeline stage, `romanize.ts`, the data layout, or how the sibling repos fit
- `docs/data-and-accuracy.md` — optimising anything, quoting a metric, or touching the ranker
- `docs/harvest.md` — importing data, or writing a script that talks to a reference converter
- `docs/roadmap.md` — choosing what to work on next
- `docs/rulings.md` — changing romanization, the guesser, the suffix table, tiers, or anything about o/ö
- `docs/architecture-rationale.md` — re-litigating algorithm-vs-model
- `docs/parallel-corpus.md` — ingesting reader-written sentences, or scoring against them
- `docs/shape-names.md` — the reader's names for letter shapes (титэм, гэдэс, шүд …)
- mongol-bichig `skills/mongol-bichig/references/national-rule.md` and `national-rule-suffixes.md` — the 2026 national rule: which allomorph a stem selects, залгах vs дагуулах
- mongol-bichig `skills/mongol-bichig/references/` — any question about the script itself
