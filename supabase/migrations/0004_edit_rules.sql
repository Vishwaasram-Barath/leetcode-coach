-- Only self-reported attempts can be changed. Without this, someone could
-- rewrite a blind redo, or relabel their own report as tracked.
-- Deleting is still allowed for every one of your own attempts.

drop policy "Users can change their own attempts" on public.attempts;

create policy "Users can change their own self-reported attempts"
  on public.attempts for update to authenticated
  using ((select auth.uid()) = user_id and source = 'self-reported')
  with check ((select auth.uid()) = user_id and source = 'self-reported');
