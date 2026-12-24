-- ander/planner: task sync.
-- Run once in Supabase → SQL Editor → New query. Safe to run again.

create table if not exists public.tasks (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  data       jsonb,                    -- the task itself; null when deleted
  updated_at timestamptz not null,     -- when it last changed, on whichever device
  deleted    boolean     not null default false,
  primary key (user_id, id)
);

-- Row Level Security: every account sees and changes only its own tasks.
alter table public.tasks enable row level security;

drop policy if exists "read own tasks" on public.tasks;
create policy "read own tasks" on public.tasks
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "add own tasks" on public.tasks;
create policy "add own tasks" on public.tasks
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "change own tasks" on public.tasks;
create policy "change own tasks" on public.tasks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "remove own tasks" on public.tasks;
create policy "remove own tasks" on public.tasks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- The newest change wins on the server too: an older copy from a device that was
-- offline can't overwrite a newer edit.
create or replace function public.tasks_keep_newest()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.updated_at < old.updated_at then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_keep_newest on public.tasks;
create trigger tasks_keep_newest
  before update on public.tasks
  for each row execute function public.tasks_keep_newest();

-- Live updates: the other device hears about a change within seconds.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;
end;
$$;
