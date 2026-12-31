# LeetCode Coach

A web app that answers one question: **can you solve this alone yet?**

Status: early work in progress. The home page shows made-up sample data.

## Run it

You need Node.js 22.18 or newer and a free [Supabase](https://supabase.com) project.

1. Run the SQL in `supabase/migrations` in Supabase's SQL Editor.
2. Turn on GitHub sign-in in Supabase, and allow `http://localhost:3000/auth/callback` as a redirect URL.
3. Copy `.env.example` to `.env.local` and fill in both values.
4. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

Run the tests with `npm test`.

## Built with

Next.js, TypeScript, Tailwind CSS and Supabase.
