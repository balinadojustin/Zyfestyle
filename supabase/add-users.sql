-- STEP 2: paste this into the Supabase SQL Editor and type your real emails THERE
-- (lowercase). Do not save real emails in this file: your GitHub code is public.
-- Run it, THEN create the
-- two users in Authentication > Users > Add user.
insert into public.allowed_emails (slot, email) values
  (1, 'me@example.com'),
  (2, 'her@example.com')
on conflict (slot) do update set email = excluded.email;
