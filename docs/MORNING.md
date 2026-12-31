# Morning note

All tasks (0 to 15) are done. Lint, 87 tests and build pass. Nothing was pushed or deployed.

## What works
- Log an attempt (`/log`), blind redo (`/redo`), today's plan (`/today`).
- Your attempts for a problem, with edit and delete (`/attempts`). CSV import.
- Home: independence map, "Try the intended pattern" and "Repeated mistakes".
- Unsaved text survives a refresh. A clear message when the database can't be reached.

## Blocked
Nothing is blocked. Not proven yet:
- Tested against a stand-in database, not your Supabase or a real GitHub sign-in.
- GitHub Actions has not run, because nothing is pushed.
- Not tried on a real phone, screen reader or slow network.

## SQL files, in this order
Run in Supabase's SQL Editor. Run each file once; skip any you have already run.
1. `0001_first_tables.sql` (already done)
2. `0002_first_problems.sql` (already done)
3. `0003_neetcode_150.sql` (the other 131 problems)
4. `0004_edit_rules.sql` (only self-reported attempts can be edited)
5. `0005_mistakes.sql` (mistake tags)

All are in `supabase/migrations/`.

## Five things to try
Start the app with `npm run dev`, open http://localhost:3000 and sign in.
1. `/today`: check the suggested problem is in a topic you have started.
2. `/log`: paste some code, refresh, check it is still there, then save.
3. Tick a mistake on two attempts and look at the home page.
4. `/redo`: solve one for real, press the honest button, then tick any mistakes.
5. Turn your Wi-Fi off and open `/today`: it should say it can't connect.

## Worth a look
- `docs/DECISIONS.md`: choices made for you, and known limits.
- `docs/STUDY.md`: interview questions for each task.
