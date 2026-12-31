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

## Task 2: log an attempt

- `src/app/log/page.tsx`: the `/log` page. On the server it loads problems and patterns for the signed-in user.
- `src/app/log/log-form.tsx`: the form in the browser, with the timer.
- `src/app/log/actions.ts`: the server action that checks and saves the attempt.
- `src/lib/attempt-form.ts`: the rules for each value, and how text becomes database columns.
- `src/lib/attempt-form.test.ts`: tests those rules, and that the saved row reads back correctly.
- `src/lib/timer.ts`: timer maths. `timer.test.ts` tests it.
- `src/components/browser-values.ts`: reads the clock, today's date and the saved timer.
- `src/components/attempt-fields.tsx`: the questions about an attempt, kept apart so other pages can reuse them.
- `src/components/page-shell.tsx`: the frame shared by pages (back link, heading, loading text).
- `src/components/styles.ts`: shared class names.

**Q: How does the timer survive a refresh?**
A: It saves the start time in `localStorage`, not a running count. After a refresh, time passed is simply now minus start.

**Q: The form already has `required`. Why check again on the server?**
A: Browser checks are only for convenience. Anyone can send a request straight to the server action.

## Task 3: blind redo

- `src/app/redo/page.tsx`: the `/redo` page. It loads only the problem's title, difficulty and link, so old notes can't leak.
- `src/app/redo/redo-panel.tsx`: the timer and the two ending buttons.
- `src/app/redo/actions.ts`: saves the result and says where the problem now stands.
- `src/lib/redo-form.ts`: checks the ending and builds the row (tracked, help level 0).
- `src/lib/dates.ts`: today's date in the user's time zone.
- `src/lib/redo-form.test.ts`: tests both endings and that two passes on separate days give Proven.

**Q: Why does the server work out the date of a redo?**
A: Proven needs two separate days. If the browser sent the date, one sitting could claim two days.

**Q: Why hide the topic as well as the notes?**
A: A topic such as "Stack" gives the method away, and the redo tests whether you can find it.

## Task 4: edit or delete an attempt

- `src/app/attempts/page.tsx`: lists your attempts for one problem.
- `src/app/attempts/edit/page.tsx` and `edit-form.tsx`: edit a self-reported attempt.
- `src/app/attempts/actions.ts`: the server actions that update and delete.
- `src/app/attempts/delete-button.tsx`: asks before deleting.
- `src/lib/attempt-rules.ts`: the one rule for what can be edited. `attempt-rules.test.ts` tests it.
- `src/components/problem-picker.tsx`: choose a problem (used here and by blind redo).
- `supabase/migrations/0004_edit_rules.sql`: makes the database enforce the editing rule too.

**Q: The page hides the Edit link. Is that enough?**
A: No. Anyone can call a server action directly, so the update itself only matches self-reported rows.

**Q: Why also put the rule in the database?**
A: The publishable key lets a signed-in user talk to Supabase without going through the app. Only the database can stop that.

## Task 5: independence map

- `src/components/problems-section.tsx`: on the home page, shows your map when signed in and the made-up sample when signed out.
- `src/lib/independence-map.ts`: groups problems by topic and works out each status and history. `independence-map.test.ts` tests it.
- `src/lib/load-attempts.ts`: loads all your attempts, 1,000 at a time.

**Q: Why is "Proven" not a column in the database?**
A: It is worked out from blind redos each time. A saved copy could disagree with the attempts, for example after one is deleted.

**Q: Why load attempts in pages?**
A: Supabase returns at most 1,000 rows per request. Without paging, older attempts would be silently missing.

## Task 6: the NeetCode 150

- `supabase/migrations/0003_neetcode_150.sql`: adds the 131 problems that `0002` didn't have.
- `src/lib/db/problems.test.ts`: checks there are exactly 150, with no repeated links and no missing patterns.

**Q: Why a new migration instead of editing `0002`?**
A: `0002` has already run on the real database. Editing it would not run it again, so the files and the database would disagree.

**Q: What happens if a pattern name is misspelt?**
A: The lookup returns nothing, the column refuses an empty value, and the whole insert fails. No half-filled list.

## Task 7: today's plan

- `src/lib/plan.ts`: the redo table, and how the new problem and redos are picked. `plan.test.ts` tests every row.
- `src/app/today/page.tsx`: loads problems and attempts.
- `src/app/today/plan-view.tsx`: builds the plan in the browser, which knows today's date.

**Q: Why is the plan built in the browser?**
A: The server's date may differ from yours. At 11pm in one country it is already tomorrow in another.

**Q: Why keep the rules in `plan.ts` and not in the page?**
A: Plain functions with no database or screen are easy to test with any date.

## Task 8: automatic checks

- `.github/workflows/checks.yml`: tells GitHub to run lint, tests and build on every push. It has not run yet, because nothing has been pushed.

**Q: Why `npm ci` and not `npm install`?**
A: `npm ci` installs exactly the versions in `package-lock.json`, so GitHub tests what you tested.

**Q: How can the build pass without your Supabase keys?**
A: No page contacts Supabase while building. The settings are only read when someone visits.

## Task 9: quality pass

- `src/app/error.tsx`: what you see if a page breaks, with a "Try again" button.
- `src/components/form-message.tsx`: the success or error line after saving, announced by screen readers.
- `src/lib/dates.test.ts`: tests the future-date rule.

**Q: Why are Save buttons disabled for a moment when a page loads?**
A: Until the JavaScript is running, pressing Save would make the browser send the form itself, and what you typed would be lost.

**Q: Why move focus after "Start blind redo"?**
A: The pressed button disappears. Without moving focus, keyboard users are sent back to the top of the page.

## Task 10: say when the database can't be reached

- `src/lib/session-state.ts`: decides between signed in, signed out, and couldn't check. `session-state.test.ts` tests it against an address where nothing is listening.
- `src/components/not-signed-in.tsx`: the message a page shows for the last two.

**Q: Why isn't a failed check the same as signed out?**
A: The user's session may be fine. Telling them to sign in again is wrong and doesn't help.

**Q: Which errors count as "couldn't check"?**
A: No network and server errors (500 and above). A rejected session means signed out.

## Task 11: keep unsaved text

- `src/lib/drafts.ts`: reads and writes drafts in `localStorage`, and clears everything at sign-out. `drafts.test.ts` tests it.
- `src/components/sign-out-button.tsx`: clears this browser's drafts and timers, then signs out.

**Q: Why `localStorage` and not the database?**
A: A draft is unfinished and only matters on this computer. Saving it online would add a table and requests for little gain.

**Q: Why clear it at sign-out?**
A: `localStorage` belongs to the browser, not the account. The next person would otherwise see your text and timers.

## Task 12: better choices in today's plan

- No new files. `src/lib/plan.ts` now prefers a topic you've started, and shows a started but unsolved problem as "Finish this one", in place of a new one.

**Q: Which topic does the new problem come from?**
A: One you've started but not finished. With several, the one with your latest attempt. Otherwise the earliest untouched one.

**Q: Why no blind redo for a problem you never solved?**
A: A redo tests whether you can do it again. There is no "again" before the first solve.

**Q: Why isn't an unfinished problem in the redo list?**
A: That list has three places and shows the most overdue first. A long backlog would hide it for weeks.

## Task 13: pattern check

- `src/lib/pattern-check.ts`: decides when a solve used a different pattern, and words the message. `pattern-check.test.ts` tests it.

**Q: Why is a blank pattern never flagged?**
A: Blank means "not sure". Flagging it would be a guess.

**Q: Why show nothing on the blind redo page?**
A: Naming the expected pattern there would give the answer away.

## Task 14: repeated mistakes

- `supabase/migrations/0005_mistakes.sql`: the tag list, the links to attempts, and their Row Level Security.
- `src/lib/db/mistakes.test.ts`: checks another user can't touch your tags, and that deleting an attempt removes them.
- `src/lib/mistakes.ts`: counts repeated mistakes. `mistakes.test.ts` tests it.
- `src/lib/load-mistakes.ts`: loads and saves tags, and notices when `0005` hasn't been run.
- `src/components/mistake-checkboxes.tsx`: the tick boxes.
- `src/app/redo/mistake-prompt.tsx`: offers the boxes after a blind redo ends.

**Q: Why a separate table for the links?**
A: One attempt can have many mistakes and one mistake can happen in many attempts. That is "many to many", which needs a table in between.

**Q: What does `on delete cascade` do?**
A: Deleting an attempt also deletes its links, so none are left pointing at nothing.

## Task 15: error page and recheck

- No new files. `src/app/error.tsx` was tested with a temporary failure, then every page was checked again.

**Q: When do you see `error.tsx` rather than a page's own message?**
A: When something unexpected is thrown. Problems the code expects, such as a failed load, show their own message.

**Q: What does "Try again" do?**
A: It asks Next.js to fetch and draw that page again, so a passing fault clears without reloading the whole site.

## Redesign

- `src/app/globals.css`: names every colour once, for light and dark. The rest of the app uses the names, such as `bg-surface`.
- `src/components/site-header.tsx`: the menu on every page.
- `src/components/next-step.tsx`: the yellow box on the home page. It uses the same `buildPlan` as Today's plan.
- `src/components/independence-map.tsx`: the map, with one tile per problem.
- `src/components/tile.tsx`: draws one tile.
- `src/lib/map-tile.ts`: decides what a tile says, from "Not tried" to "Proven".

**Q: Why name colours by their job, not by their shade?**
A: Dark mode and later changes only need an edit in one file. "Surface" can be white in light mode and near-black in dark mode.

**Q: Is colour the only way to tell tiles apart?**
A: No. Each tile has a name for screen readers and on hover, and there is a list by name under the map.

## Help for new users

- `src/components/getting-started.tsx`: three steps on the home page, shown until your first blind redo.
- `src/app/guide/page.tsx`: the full guide. It works without signing in.
- `src/components/problem-options.tsx`: the list for choosing a problem, grouped by topic.

**Q: How does the app know you are new?**
A: It looks at your attempts. No blind redo yet means the steps still show. Nothing extra is saved.

**Q: Why isn't the list grouped by topic on Blind redo?**
A: The topic hints at the pattern, so that page never loads it.
