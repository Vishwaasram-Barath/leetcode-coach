-- Mistake tags, chosen by hand and linked to attempts.

create table public.mistake_tags (
  id smallint generated always as identity primary key,
  name text not null unique
);

create table public.attempt_mistakes (
  -- Deleting an attempt or a tag deletes its links too.
  attempt_id bigint not null references public.attempts (id) on delete cascade,
  tag_id smallint not null references public.mistake_tags (id) on delete cascade,
  primary key (attempt_id, tag_id)
);

alter table public.mistake_tags enable row level security;
alter table public.attempt_mistakes enable row level security;

revoke all on public.mistake_tags, public.attempt_mistakes from anon, authenticated;
grant select on public.mistake_tags to authenticated;
grant select, insert, delete on public.attempt_mistakes to authenticated;

create policy "Signed-in users can read mistake tags"
  on public.mistake_tags for select to authenticated using (true);

-- A link belongs to whoever owns the attempt it points at.
create policy "Users can read their own mistake links"
  on public.attempt_mistakes for select to authenticated
  using (exists (select 1 from public.attempts a
    where a.id = attempt_id and a.user_id = (select auth.uid())));

create policy "Users can add links to their own attempts"
  on public.attempt_mistakes for insert to authenticated
  with check (exists (select 1 from public.attempts a
    where a.id = attempt_id and a.user_id = (select auth.uid())));

create policy "Users can remove links from their own attempts"
  on public.attempt_mistakes for delete to authenticated
  using (exists (select 1 from public.attempts a
    where a.id = attempt_id and a.user_id = (select auth.uid())));

insert into public.mistake_tags (name) values
  ('Used the result of an in-place method'),
  ('Forgot () when calling a method'),
  ('Used the wrong brackets'),
  ('Return inside the loop'),
  ('Off by one'),
  ('Missed an edge case'),
  ('Changed a list while looping over it'),
  ('Mixed up = and =='),
  ('Looked up a missing key or index'),
  ('Forgot to reset a variable'),
  ('Wrong loop condition'),
  ('Too slow for the input size');
