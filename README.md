# Lift Log

A single-file workout tracker for a four-day split (push / legs / pull / full body).
Log weights and per-set reps, watch each lift's progression, and swap exercises in and out.

**Live:** https://15ayushdm.github.io/lift-log/

## Install it

On iPhone: open the site in Safari, Share, **Add to Home Screen**. It gets its own
icon and opens full screen with no browser chrome. A home screen web app has its own
storage, so sign in once more inside it.

## Offline

A service worker caches the page, the icons and the sign-in library, so the app opens
and works in a gym with no signal. Entries logged offline are saved on the device and
marked pending; when the connection returns they are merged with whatever the server
has rather than one side overwriting the other, so neither a gym session nor another
device's entries are lost. Nothing from Supabase is ever cached: live data and
credentials always come from the network.

## How it works

Everything is one `index.html` — no build step, no dependencies beyond a Google Fonts
stylesheet and the Supabase client. Open the file directly from disk and it runs
(without sync, which needs a real origin).

- **Intensity.** Each exercise is set to a heavy, moderate or light week, with its
  own rep range for each (heavy defaults to 3-5 on compound lifts). The whole day
  can be switched at once, or a single exercise overridden.
- **Targets.** Each exercise carries a set count and the rep range for its current
  intensity, shown as `Heavy 3×3–5`.
- **Progression.** When every set reaches the top of the range, the exercise is flagged
  "Add weight". The rule is to add 2.5–5 lb and work back up from the bottom of the range.
  Each entry records the intensity it was done at, and the chart draws one line per
  intensity, so a heavy week's weight is never compared against a light week's.
- **Attendance.** The progress tab opens with five weeks of training days, laid out by
  weekday and shaded by how many exercises were logged. Planned days with nothing
  logged are outlined, so a day being skipped week after week shows up as a pattern
  rather than just a lower total.
- **One-offs.** An exercise can be added for today only. It sits on its day for the
  rest of that week, so a late log still works, then leaves the plan before that
  weekday comes round again — next week is untouched. Its history stays, under
  *One-off sessions* in the progress tab, and **Keep every week** promotes one into
  the plan if it turns out to be worth repeating.
- **Editing.** Any exercise can be renamed, moved to another day, retired, or swapped out —
  either starting a fresh history or keeping the existing curve.

## Data

Sign in with an email and password and the log syncs across devices, backed by a
Supabase table. Signing in and creating an account send no email at all.

**Forgot password** does send one, through Supabase's built-in sender, which is a
testing service capped at roughly two messages an hour. If it rate-limits, the
password can also be set directly from the Supabase dashboard under
Authentication → Users, which needs no email. Configuring custom SMTP removes the
cap if resets ever become routine. Entries are also written to `localStorage`, so the page keeps working while
signed out or offline and uploads on the next change.

The Supabase project URL and publishable key in `index.html` are meant to ship in
browser code. What protects the data is row-level security on the `lift_log` table:
every query is filtered to the signed-in account, so another visitor to this page
gets their own empty log and cannot read or modify anyone else's.

**Export backup** writes a dated JSON file and **Import backup** reads one back,
for moving data by hand or keeping a copy outside the database.

Private windows usually block `localStorage`; the page says so rather than dropping
entries silently.

## Editing the plan

The starting exercises, weights and rep ranges are the `SEED_EXERCISES`,
`SEED_WEIGHTS` and `SEED_RANGES` tables near the top of the script. They apply only on
a browser's first visit — after that everything comes from saved data.
