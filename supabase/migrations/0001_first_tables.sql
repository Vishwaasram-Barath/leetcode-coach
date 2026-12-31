-- Tables for the first version of LeetCode Coach.

create table public.patterns (
  id smallint generated always as identity primary key,
  name text not null unique
);

create table public.problems (
  number integer primary key check (number > 0), -- LeetCode's own number
  title text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  topic text not null,
  url text not null,
  expected_pattern_id smallint not null references public.patterns (id)
);

create table public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  problem_number integer not null references public.problems (number),
  attempted_on date not null, -- the user's own calendar day
  solved boolean not null,
  minutes integer check (minutes > 0),
  -- 0 alone, 1 small hint, 2 big hint, 3 given code, 4 copied, blank = unknown
  help_level smallint check (help_level between 0 and 4),
  is_blind_redo boolean not null default false,
  source text not null default 'self-reported'
    check (source in ('self-reported', 'tracked')),
  code text,
  pattern_used_id smallint references public.patterns (id),
  notes text,
  created_at timestamptz not null default now(),
  -- A blind redo must happen in the app, with no help.
  constraint blind_redo_is_tracked_and_unaided check (
    not is_blind_redo
    or (source = 'tracked' and help_level is not distinct from 0)
  )
);

-- Makes "all my attempts at this problem, in date order" fast.
create index attempts_user_problem_date
  on public.attempts (user_id, problem_number, attempted_on);

-- Row Level Security: with this on, no row is visible until a policy allows it.
alter table public.patterns enable row level security;
alter table public.problems enable row level security;
alter table public.attempts enable row level security;

-- Grants decide which actions are possible. Policies decide which rows.
revoke all on public.patterns, public.problems, public.attempts from anon, authenticated;
grant select on public.patterns, public.problems to authenticated;
grant select, insert, update, delete on public.attempts to authenticated;

create policy "Signed-in users can read patterns"
  on public.patterns for select to authenticated using (true);

create policy "Signed-in users can read problems"
  on public.problems for select to authenticated using (true);

create policy "Users can read their own attempts"
  on public.attempts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own attempts"
  on public.attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can change their own attempts"
  on public.attempts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own attempts"
  on public.attempts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- The fixed list of patterns.
insert into public.patterns (name) values
  ('Hash map'), ('Hash set'), ('Sorting'), ('Bucket sort'),
  ('Prefix and suffix'), ('String encoding'), ('Two pointers'),
  ('Sliding window'), ('Stack'), ('Monotonic stack'), ('Binary search'),
  ('Linked list'), ('Fast and slow pointers'), ('Depth-first search'),
  ('Breadth-first search'), ('Trie'), ('Heap'), ('Backtracking'),
  ('Union find'), ('Topological sort'), ('Shortest path'),
  ('Dynamic programming'), ('Greedy'), ('Intervals'), ('Matrix'),
  ('Math'), ('Bit manipulation');
