# Lift Log

A single-file workout tracker for a four-day split (push / legs / pull / full body).
Log weights and per-set reps, watch each lift's progression, and swap exercises in and out.

**Live:** https://15ayushdm.github.io/lift-log/

## How it works

Everything is one `index.html` — no build step, no dependencies beyond a Google Fonts
stylesheet. Open the file directly from disk and it runs.

- **Targets.** Each exercise carries a set count and rep range, shown as `3×6–8`.
- **Progression.** When every set reaches the top of the range, the exercise is flagged
  "Add weight". The rule is to add 2.5–5 lb and work back up from the bottom of the range.
- **Editing.** Any exercise can be renamed, moved to another day, retired, or swapped out —
  either starting a fresh history or keeping the existing curve.

## Data

Entries are saved to `localStorage`, so they stay in the browser that wrote them.
They do not sync between devices. Use **Export backup** to write a dated JSON file
and **Import backup** to load it somewhere else.

Private windows usually block `localStorage`; the page says so rather than dropping
entries silently.

## Editing the plan

The starting exercises, weights and rep ranges are the `SEED_EXERCISES`,
`SEED_WEIGHTS` and `SEED_RANGES` tables near the top of the script. They apply only on
a browser's first visit — after that everything comes from saved data.
