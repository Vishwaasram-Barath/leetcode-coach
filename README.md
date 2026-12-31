# LeetCode Coach

A web app that answers one question: **can you solve this alone yet?**

**Live site:** https://leetcode-coach-seven.vercel.app

## What it does

The problems are the NeetCode 150, a well-known list of LeetCode problems for coding interviews.
This project is not connected to NeetCode or LeetCode.

- Sign in with GitHub. Visitors who aren't signed in see made-up sample data.
- Log an attempt with a timer, or import past attempts from a CSV file.
- Blind redo: solve a problem again with your old notes and code hidden.
- Independence map: each problem is Not yet, One solo pass, or Proven, with its history.
- Today's plan: one problem to finish or start, and up to three to go back to.
- Pattern check: says when your solution used a different pattern from the intended one.
- Repeated mistakes: tick what went wrong, and see what keeps coming back.
- Unsaved text survives a refresh and is cleared when you sign out.

## What the labels mean

| Label | Meaning |
|---|---|
| Self-reported | You told the app how it went |
| Tracked | Done as a blind redo in the app |
| Proven | Two blind redos passed on separate days, with no failure in between |

## Limits of "Proven"

Proven is a record of what you said happened, not an exam result.

- The app can't see LeetCode. You press "LeetCode accepted it" yourself.
- It can't tell whether you looked something up in another tab, or had seen the answer just before.
- It hides only its own notes. The "My attempts" page and your own files still show them.
- Deleting a failed blind redo removes it from the history.
- The database stops you editing tracked attempts, but someone using their own sign-in token
  could add a false one to their own account. It can't affect anyone else's.
- Mistake tags and patterns are whatever you chose. The app doesn't read your code.
- Two days apart is a small gap. Proven does not mean remembered for good.

## Run it

You need Node.js 22.18 or newer and a free [Supabase](https://supabase.com) project.

1. Run the SQL files in `supabase/migrations` in Supabase's SQL Editor, in number order.
2. Turn on GitHub sign-in in Supabase, and allow `http://localhost:3000/auth/callback` as a redirect URL.
3. Copy `.env.example` to `.env.local` and fill in both values.
4. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

Run the tests with `npm test`. They use a throwaway database in memory, never Supabase.

## Built with

Next.js, TypeScript, Tailwind CSS and Supabase. Hosted on Vercel.
