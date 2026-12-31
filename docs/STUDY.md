# Study notes

One short section per task: what each new file does, and two interview questions.

## Task 0: safety net

- `.gitignore`: lists what Git must never save: `node_modules`, build output, `.env*` (keys) and `*.csv` (private notes). `!.env.example` lets the empty example through.
- `docs/QUEUE.md`: the list of tasks and the rules for each.
- `docs/DECISIONS.md`: choices made along the way, and why.
- `docs/STUDY.md`: this file.

**Q: Why add `.gitignore` before the first commit?**
A: Git keeps history. A key committed once stays in old commits even after the file is deleted.

**Q: What is the difference between a commit and a push?**
A: A commit saves a snapshot on this computer. A push copies commits to a server such as GitHub.

## Task 1: database tests

- `src/lib/db/test-database.ts`: starts a Postgres database in memory (PGlite), adds a stand-in for Supabase's `auth` parts, then runs every migration in order. `queryAs` runs a query as one user.
- `src/lib/db/security.test.ts`: checks that one user can't read, change or delete another user's attempts.

**Q: What is Row Level Security?**
A: Postgres rules that decide which rows each user may see or change. The database enforces them, so a bug in the app can't leak another user's rows.

**Q: Why does blocked updating not raise an error?**
A: Rows hidden by a policy are simply invisible, so the update matches 0 rows. Inserting a row in someone else's name does raise an error.
