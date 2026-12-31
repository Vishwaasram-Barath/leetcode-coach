# Morning note

All 10 tasks (0 to 9) are done. Lint, 63 tests and build pass. Nothing was pushed or deployed.

## What works
- Log an attempt (`/log`), blind redo (`/redo`), today's plan (`/today`).
- Your attempts for a problem, with edit and delete (`/attempts`).
- Independence map with Proven history on the home page. CSV import as before.
- All 150 problems, once you run the SQL below.

## Blocked
Nothing is blocked. Not proven yet:
- Tested against a stand-in database, not your Supabase or a real GitHub sign-in.
- GitHub Actions has not run, because nothing is pushed.
- Not tried on a real phone, screen reader or slow network.

## SQL you must run
In Supabase's SQL Editor, in this order. `0001` and `0002` are already done.
1. `supabase/migrations/0003_neetcode_150.sql` (the other 131 problems)
2. `supabase/migrations/0004_edit_rules.sql` (only self-reported attempts can be edited)

## Five things to try
Start the app with `npm run dev`, open http://localhost:3000 and sign in.
1. Home: check your imported attempts appear on the map.
2. `/today`: see whether the three redos make sense to you.
3. `/log`: start the timer, refresh, check it kept counting, then save.
4. `/redo`: pick a problem and solve it for real. Press the honest button.
5. `/attempts`: edit one self-reported attempt. The blind redo should have no Edit link.

## Worth a look
- `docs/DECISIONS.md`: choices I made for you, and known limits.
- The expected pattern for each new problem was my choice. Check any that look wrong.
- `docs/STUDY.md`: interview questions for each task.
