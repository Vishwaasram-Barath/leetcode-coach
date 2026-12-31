# Decisions

## Task 0
- Used the Git repository that already existed (it had no commits yet) and the existing Git name and no-reply email.

## Task 1
- The test database copies Supabase's default of granting new tables to both roles, so a migration that forgets to revoke would be noticed.

## Task 2
- Minutes, pattern, code and notes are optional. Solved and help level must be answered ("Not sure" is allowed for help).
- The date can be any past day, because self-reported attempts may be logged late.
- The timer is kept per browser, not per account.

## Task 3
- "The timer is always on" means it starts with the redo and has no pause or clear. There is no cancel: a redo started by mistake is ended, then deleted.
- The topic is hidden too, because it hints at the pattern.
- Code and notes are optional on a blind redo.
- "One solo pass" means the latest blind redo passed but the problem isn't Proven yet.

## Task 4
- "Self-reported can be edited" means everything tracked is locked, not only blind redos.
- Added `0004_edit_rules.sql` so the database enforces this as well. It is numbered 0004 because the queue reserves 0003 for the problem list.
- Deleting a failed blind redo can bring Proven back. That follows "any attempt can be deleted"; it only affects your own record.

## Task 5
- A badge shows where each result came from: Proven, or else the latest attempt's source.
- A topic opens by itself once it has an attempt. The others stay closed, so 150 problems stay readable.
- History dates show the year only when it isn't the current one.

## Task 6
- Source of the list: `.problemSiteData.json` in the public repository github.com/neetcode-gh/leetcode. It gave 150 entries.
- Titles are copied from that source, which drops some punctuation (for example "N Queens").
- The source has no expected pattern, so those were chosen by hand. Check any that look wrong.

## Task 7
- The plan has its own page, `/today`.
- If rows of the table clash, the shorter wait wins: a Proven problem whose latest attempt needed help is due sooner.
- A blind redo "I needed help" counts as not solved, so 2 days.
- The new problem is the easiest untried one in the earliest topic that still has one.

## Task 8
- The checks use Node 24. They need no secrets.

## Task 9: problems found and fixed
- Import only looked at the first 1,000 saved rows when skipping copies. It now loads them all.
- Import accepted future dates. Now refused, on the page and on the server.
- Save pressed before the page's JavaScript loaded would lose the form. Buttons now wait.
- Success messages might not be read out by screen readers. They now use a box that is always present.
- Keyboard focus was lost after "Start blind redo" and after "Keep it".
- There was no friendly page for unexpected errors. Added `error.tsx` (triggered and checked in task 15).
- Date and other browser controls were hard to see in dark mode (fixed during task 2).

## Task 9: known, not changed
- (Fixed in task 11) Two accounts on one browser shared timers.
- (Fixed in task 11) Log-form text was lost on refresh.
- (Fixed in task 10) Pages said you were signed out when Supabase couldn't be reached.
- Import treats a logged attempt with the same problem and date as already saved.
- Tracked and Proven can be faked by calling Supabase directly (your own records only). Fixing it needs a secret server key.
- Not tested: a real screen reader, a real phone, and a real slow network.

## Task 10
- A visitor with no session cookie counts as signed out even when Supabase is down, so they still see the sample.
- The "can't say it is offline" limit listed under Task 9 is now fixed.

## Task 11
- On `/log`, each problem has a draft. Text typed before choosing a problem moves to the one you choose.
- The chosen problem is put in the address, so a refresh returns to it. The log timer is still one per browser.
- Drafts are cleared at sign-out only, not when a session expires by itself.

## Task 12
- "Never solved" means no attempt of any kind is marked solved.
- Changed later by the owner: an unfinished problem now shows straight away, in place of the new problem. It used to wait 2 days and could be buried under older redos. With several, the latest is shown.
- The plan's "Redo" heading is now "Go back to", because it also holds problems to finish.

## Task 13
- A problem is on the home list if its latest solve with a pattern filled in used a different one. A later solve with no pattern changes nothing.
- A blind redo records no pattern, so it takes a logged (or edited) attempt to clear a problem from the list.
- The home list names the expected pattern. That is a hint if you redo the problem later.

## Task 14
- Twelve tags, fixed in `0005`. Adding one means a new migration.
- A mistake is "repeated" when two or more attempts have it, even at the same problem.
- Tags can be added to a blind redo only right after it ends, because tracked attempts can't be edited.
- If saving the tags fails, the attempt is still saved and the message says so.

## Task 15
- The error page was tested with a failure added for one build and then removed. It was not committed.

## Redesign

- The owner found the first design too plain. The home page now leads with one next step, then the map.
- Map tiles show how a problem went. Labels (Self-reported, Tracked, Proven) show how sure we are. They answer different questions, so only Proven looks the same in both.
- "Try the intended pattern" starts closed on the home page, because a pattern's name is a hint for a blind redo.
- The app tells Dark Reader to leave it alone, because it has its own dark colours.
- Colours changed at the owner's request: black, greys and one yellow. Yellow is kept for the next step, main buttons and problems passed alone. Red appears only in error messages.

## Help for new users

- The owner found the app unclear for first-time users, and wanted it plain that the problems are the NeetCode 150.
- Steps on the page were chosen over a pop-up tour: they can be read at any time and don't block the page.
- The guide says that the person running the app can see saved attempts.
