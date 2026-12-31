# Decisions

## Task 0
- Used the Git repository that already existed (it had no commits yet) and the existing Git name and no-reply email.

## Task 1
- The test database copies Supabase's default of granting new tables to both roles, so a migration that forgets to revoke would be noticed.
