
create table if not exists public.smart_creatives_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  status text not null default 'active' check (status in ('draft','active','paused','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smart_creatives_sponsorship_pledges (
  id uuid primary key default gen_random_uuid(),
  sponsor_name text,
  sponsor_email text not null,
  pledge_type text not null check (pledge_type in ('general','participant','programme','cohort','equipment')),
  participant_id uuid references public.smart_creatives_participants(id) on delete set null,
  programme_category text,
  amount_minor bigint check (amount_minor is null or amount_minor > 0),
  currency text not null default 'NGN' check (currency in ('NGN','USD')),
  status text not null default 'interest' check (status in ('interest','pledged','partially_funded','funded','cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smart_creatives_rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  reward_type text not null default 'equipment' check (reward_type in ('laptop','tablet','stylus','art_kit','accessory','cash','other')),
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'proposed' check (status in ('proposed','funded','available','awarded','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smart_creatives_reward_awards (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.smart_creatives_rewards(id) on delete restrict,
  participant_id uuid not null references public.smart_creatives_participants(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  award_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  unique (reward_id, participant_id)
);

create table if not exists public.smart_creatives_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  summary text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists smart_creatives_donations_participant_id_idx
  on public.smart_creatives_donations(participant_id);
create index if not exists smart_creatives_audit_events_created_at_idx
  on public.smart_creatives_audit_events(created_at desc);
create index if not exists smart_creatives_sponsorship_pledges_status_idx
  on public.smart_creatives_sponsorship_pledges(status, created_at desc);

alter table public.smart_creatives_tracks enable row level security;
alter table public.smart_creatives_sponsorship_pledges enable row level security;
alter table public.smart_creatives_rewards enable row level security;
alter table public.smart_creatives_reward_awards enable row level security;
alter table public.smart_creatives_audit_events enable row level security;

grant select, insert, update, delete on public.smart_creatives_tracks to authenticated;
grant select, insert, update, delete on public.smart_creatives_sponsorship_pledges to authenticated;
grant select, insert, update, delete on public.smart_creatives_rewards to authenticated;
grant select, insert, update, delete on public.smart_creatives_reward_awards to authenticated;
grant select, insert on public.smart_creatives_audit_events to authenticated;

create policy "Admins manage smart creatives tracks" on public.smart_creatives_tracks
for all to authenticated using (public.smart_creatives_is_admin()) with check (public.smart_creatives_is_admin());
create policy "Admins manage smart creatives pledges" on public.smart_creatives_sponsorship_pledges
for all to authenticated using (public.smart_creatives_is_admin()) with check (public.smart_creatives_is_admin());
create policy "Admins manage smart creatives rewards" on public.smart_creatives_rewards
for all to authenticated using (public.smart_creatives_is_admin()) with check (public.smart_creatives_is_admin());
create policy "Admins manage smart creatives reward awards" on public.smart_creatives_reward_awards
for all to authenticated using (public.smart_creatives_is_admin()) with check (public.smart_creatives_is_admin());
create policy "Admins read smart creatives audit events" on public.smart_creatives_audit_events
for select to authenticated using (public.smart_creatives_is_admin());
create policy "Admins insert smart creatives audit events" on public.smart_creatives_audit_events
for insert to authenticated with check (public.smart_creatives_is_admin() and actor_id = (select auth.uid()));
