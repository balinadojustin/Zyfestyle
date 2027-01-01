-- =====================================================================
-- Zyfestyle database. Run once in Supabase > SQL Editor.
-- Safe to re-run: it does not drop any data.
-- =====================================================================

-- ---------- 1. Who is allowed in: exactly two slots ------------------
create table if not exists public.allowed_emails (
  slot  smallint primary key check (slot in (1, 2)),
  email text not null unique check (email = lower(email))
);

create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 40),
  emoji        text not null default '🍀',
  color        text not null default '#5f8a5b',
  created_at   timestamptz not null default now()
);

-- True only for the two accounts. Every security policy relies on this.
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

-- Refuse any sign-up whose email is not on the list.
create or replace function public.guard_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from allowed_emails where email = lower(new.email)) then
    raise exception 'Zyfestyle is private: this email is not allowed';
  end if;
  return new;
end $$;

create or replace function public.create_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name)
  values (new.id, left(split_part(new.email, '@', 1), 40))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists zy_guard_signup on auth.users;
create trigger zy_guard_signup before insert or update of email on auth.users
  for each row execute function public.guard_signup();
drop trigger if exists zy_create_profile on auth.users;
create trigger zy_create_profile after insert on auth.users
  for each row execute function public.create_profile();

-- ---------- 2. Daily updates -----------------------------------------
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null default auth.uid() references public.profiles (id),
  category    text not null default 'Life',
  body        text not null check (length(trim(body)) between 1 and 2000),
  amount      numeric(12,2) check (amount >= 0),
  photo_path  text,
  occurred_at timestamptz not null default now()
);
create table if not exists public.post_reactions (
  id      uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id),
  emoji   text not null,
  unique (post_id, user_id, emoji)
);

-- ---------- 3. Finance -----------------------------------------------
create table if not exists public.expenses (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (length(trim(title)) > 0),
  amount         numeric(12,2) not null check (amount > 0),
  spent_at       timestamptz not null default now(),
  category       text not null,
  paid_by        uuid not null references public.profiles (id),
  payment_method text not null default 'Cash',
  notes          text,
  is_shared      boolean not null default false,
  receipt_path   text
);
create table if not exists public.budgets (
  id       uuid primary key default gen_random_uuid(),
  period   text not null check (period in ('daily','weekly','monthly')),
  -- 'everyone' = all spending, 'shared' = shared expenses only, else a user id
  scope    text not null,
  amount   numeric(12,2) not null check (amount > 0),
  unique (period, scope)
);
create table if not exists public.savings_goals (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(trim(name)) > 0),
  emoji         text not null default '🌱',
  target_amount numeric(12,2) not null check (target_amount > 0),
  target_date   date
);
create table if not exists public.savings_contributions (
  id             uuid primary key default gen_random_uuid(),
  goal_id        uuid not null references public.savings_goals (id) on delete cascade,
  user_id        uuid not null references public.profiles (id),
  amount         numeric(12,2) not null check (amount <> 0), -- negative = withdrawal
  contributed_on date not null default current_date,
  note           text
);

-- ---------- 4. Lifestyle: meals, drinks and activities in one table -----
create table if not exists public.logs (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('meal','drink','activity')),
  name        text not null check (length(trim(name)) > 0),
  type        text,                               -- meal type or drink type
  happened_at timestamptz not null default now(),
  person_id   uuid references public.profiles (id), -- null = both of us
  quantity    numeric(8,2) check (quantity > 0),
  unit        text,
  minutes     integer check (minutes between 1 and 1440),
  cost        numeric(12,2) check (cost >= 0),
  location    text,
  notes       text,
  photo_path  text
);

-- ---------- 5. Calendar and academics --------------------------------
create table if not exists public.events (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (length(trim(title)) > 0),
  starts_on        date not null,
  start_time       time,
  end_time         time,
  location         text,
  description      text,
  assignee         uuid references public.profiles (id), -- null = both
  category         text not null default 'Personal',
  recurrence       text not null default 'none'
                   check (recurrence in ('none','daily','weekly','monthly','yearly')),
  repeat_until     date,
  reminder_minutes integer check (reminder_minutes >= 0),
  check (end_time is null or start_time is null or end_time >= start_time),
  check (repeat_until is null or repeat_until >= starts_on)
);
create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (length(trim(title)) > 0),
  description  text,
  subject      text,
  kind         text not null default 'To-do',
  due_at       timestamptz,
  priority     text not null default 'Medium' check (priority in ('Low','Medium','High')),
  assignee     uuid references public.profiles (id), -- null = both
  status       text not null default 'Not Started'
               check (status in ('Not Started','In Progress','Completed')),
  completed_at timestamptz
);

-- ---------- 6. Us ----------------------------------------------------
create table if not exists public.memories (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (length(trim(title)) > 0),
  caption     text,
  memory_date date not null default current_date,
  photo_path  text
);
create table if not exists public.notes (
  id         uuid primary key default gen_random_uuid(),
  from_id    uuid not null default auth.uid() references public.profiles (id),
  body       text not null check (length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- ---------- 7. Security (Row Level Security) -------------------------
alter table public.allowed_emails enable row level security; -- no policies: nobody via the app
alter table public.profiles enable row level security;

drop policy if exists "members read" on public.profiles;
create policy "members read" on public.profiles for select to authenticated using (is_member());
drop policy if exists "edit own" on public.profiles;
create policy "edit own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Shared records: either of you can add, edit and delete.
do $$
declare t text;
begin
  foreach t in array array['expenses','budgets','savings_goals','savings_contributions','logs',
    'events','tasks','memories'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "members all" on public.%I', t);
    execute format('create policy "members all" on public.%I for all to authenticated
      using (public.is_member()) with check (public.is_member())', t);
  end loop;
end $$;

-- Personal voice: both can read, only the owner can write.
do $$
declare r record;
begin
  for r in select * from (values ('posts','author_id'), ('post_reactions','user_id'),
    ('notes','from_id')) v(t, col) loop
    execute format('alter table public.%I enable row level security', r.t);
    execute format('drop policy if exists "members read" on public.%I', r.t);
    execute format('create policy "members read" on public.%I for select to authenticated
      using (public.is_member())', r.t);
    execute format('drop policy if exists "owner write" on public.%I', r.t);
    execute format('create policy "owner write" on public.%I for all to authenticated
      using (public.is_member() and %I = auth.uid())
      with check (public.is_member() and %I = auth.uid())', r.t, r.col, r.col);
  end loop;
end $$;

-- Signed-out visitors get nothing at all.
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.allowed_emails from authenticated;

-- ---------- 8. Live sync ---------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profiles','posts','post_reactions','expenses','budgets',
    'savings_goals','savings_contributions','logs','events','tasks','memories','notes'] loop
    if not exists (select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
