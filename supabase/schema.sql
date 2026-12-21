-- TokenTrim database schema.
-- To recreate the database: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.

-- Saved reports. Stores only the inputs; savings are recomputed from them.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);

-- Email sign-ups, kept apart from reports so the public page can never show them.
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null default 'report',   -- 'report' or 'price-alert'
  created_at timestamptz not null default now()
);

-- One row per day counting AI calls, for the hard daily cap.
create table if not exists ai_usage (
  day date primary key,
  calls integer not null default 0
);

-- Row-level security on, with no public policies: the browser can read nothing.
alter table reports enable row level security;
alter table leads enable row level security;
alter table ai_usage enable row level security;

-- Atomic daily counter: returns true while the day's calls are within the cap.
create or replace function bump_ai_usage(cap integer) returns boolean
language plpgsql as $$
declare c integer;
begin
  insert into ai_usage(day, calls) values (current_date, 1)
  on conflict (day) do update set calls = ai_usage.calls + 1
  returning calls into c;
  return c <= cap;
end $$;

-- Only our server (the secret key's role) may use these tables and the function.
grant usage on schema public to service_role;
grant all on table public.reports, public.leads, public.ai_usage to service_role;
grant execute on function public.bump_ai_usage(integer) to service_role;