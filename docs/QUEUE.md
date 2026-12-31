# Work queue

Work from top to bottom, one task at a time. Finish and prove a task before starting the next.

Status: `[ ]` to do, `[x]` done and proven, `[!]` blocked (say why).

## Rules for every task

A task is done only when all of these are true:

1. Everything under its **Done when** is true.
2. `npm run lint`, `npm test` and `npm run build` all exit 0, with the output shown in the chat.
3. New pages were opened in the browser at desktop and phone width, using made-up data and a stand-in database.
4. `docs/STUDY.md` has a short section for it: what each new file does, plus two interview questions with answers.
5. It has its own local git commit.

Never:

- Push, deploy, or create anything online
- Touch the real Supabase database. Write numbered files in `supabase/migrations/` for the owner to run
- Edit a migration that has already been run (`0001`, `0002`)
- Put real notes, `import.csv`, keys or `.env.local` in the repo
- Change `G:\Study\leetcode` or `G:\Study\leetcode-tools`
- Weaken or delete a test to make it pass
- Scrape LeetCode or store its problem descriptions

If a decision isn't covered here, pick the simplest option and record it in `docs/DECISIONS.md`.
If a task fails after three real attempts, mark it `[!]`, undo its unfinished changes, and move on.

## Tasks

### [x] 0. Safety net
Start a local git repo and commit what exists now.
**Done when:** `git ls-files` shows no `.env.local` and no `.csv`, and `git status` is clean.

### [x] 1. Reusable database tests
Bring the stand-in database checks into the project, using PGlite as a development-only package.
**Done when:** `npm test` runs every migration in order, and proves that one user can't read, change or delete another user's attempts.

### [x] 2. Log a normal attempt
Page `/log`: choose a problem, use a timer or type the minutes, then enter solved or not, help level, pattern used, code and notes. Saved as self-reported.
**Done when:** the timer survives a refresh, bad values are rejected on the server too, and the saved row is correct.

### [x] 3. Blind redo
Start from a problem with old notes, code and pattern hidden. The timer is always on. It ends with either **LeetCode accepted it** or **I needed help**, which counts as not solved.
**Done when:** it saves as tracked with help level 0, both endings are tested, and two passes on separate days give Proven.

### [x] 4. Edit or delete an attempt
A page listing your attempts for one problem. Self-reported attempts can be edited. Any attempt can be deleted after a confirmation. Blind redo results can't be edited.
**Done when:** the server enforces these rules, not just the page.

### [x] 5. Independence map
Replace the sample problems for signed-in users. Group problems by topic and show each as Not yet, One solo pass, or Proven. Each problem shows its Proven history, for example "Proven 5 Jan, lost 20 Jan". Signed-out visitors still see the made-up sample.
**Done when:** a problem that was Proven and then lost shows both dates.

### [x] 6. Rest of the NeetCode 150
Write `0003_neetcode_150.sql` with the problems not already in `0002`. Titles, numbers, difficulty, topic, link and expected pattern only. Check the list against a public source, not memory.
**Done when:** the database tests show exactly 150 problems, with no duplicate links and no missing patterns.

### [x] 7. Today's plan
Suggest one new problem and up to three redos, each with a one-line reason. Days until a redo is due, counted from the latest attempt:

| Latest attempt | Redo after |
|---|---|
| Not solved, given code, or copied | 2 days |
| Small hint, big hint, or unknown | 4 days |
| Said to be alone, or one solo pass | 7 days |
| Proven | 30 days |

Show the most overdue first. No "chance of solving" percentage.
**Done when:** tests cover each row of the table, and the case where nothing is due.

### [ ] 8. Automatic checks
Add a GitHub Actions file that runs lint, tests and build on every push.
**Done when:** the same commands pass locally. It can't be proven on GitHub until the owner pushes, so say that.

### [ ] 9. Quality pass
Review the whole app for bugs, keyboard and screen reader use, empty states, slow connections and error messages. Fix real problems only. Update the README, including the limits of "Proven".
**Done when:** each problem found is fixed or listed in `docs/DECISIONS.md`.

## Stop here

Don't invent more features when the queue is finished. Write `docs/MORNING.md`, then stop.
