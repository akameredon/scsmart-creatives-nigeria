
create or replace function public.smart_creatives_is_admin()
returns boolean
language sql stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create table if not exists public.smart_creatives_participants (
  id uuid primary key default gen_random_uuid(),
  public_name text not null,
  public_bio text,
  track text not null,
  public_image_url text,
  funding_goal_minor bigint not null default 0 check (funding_goal_minor >= 0),
  currency text not null default 'NGN' check (currency in ('NGN','USD')),
  profile_consent boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','paused','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smart_creatives_donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text,
  donor_email text,
  destination_type text not null check (destination_type in ('general','participant','programme')),
  participant_id uuid references public.smart_creatives_participants(id) on delete restrict,
  programme_category text,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency in ('NGN','USD')),
  donor_message text,
  recognition_choice text not null default 'anonymous' check (recognition_choice in ('anonymous','thank_you','progress_updates')),
  payment_provider text not null default 'paystack',
  provider_reference text unique,
  checkout_url text,
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint smart_creatives_destination_consistency check (
    (destination_type = 'participant' and participant_id is not null and programme_category is null)
    or (destination_type = 'general' and participant_id is null and programme_category is null)
    or (destination_type = 'programme' and participant_id is null and programme_category is not null)
  )
);

create index if not exists smart_creatives_donations_paid_idx
  on public.smart_creatives_donations (payment_status, currency, destination_type, participant_id);
create index if not exists smart_creatives_donations_created_idx
  on public.smart_creatives_donations (created_at desc);
create index if not exists smart_creatives_participants_public_idx
  on public.smart_creatives_participants (status, profile_consent);

create table if not exists public.smart_creatives_sponsor_interests (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null,
  organisation text,
  email text not null,
  interest_type text not null check (interest_type in ('individual_sponsor','organisation','grant_programme','equipment_partner','mentor_partner','other')),
  message text,
  consent_to_follow_up boolean not null default false,
  status text not null default 'new' check (status in ('new','contacted','interested','not_interested','requirements_received','application_in_progress','committed','closed')),
  response_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smart_creatives_scholarship_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_name text not null,
  email text not null,
  location text,
  requested_track text not null,
  personal_statement text not null,
  access_needs text,
  consent_to_process boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','under_review','shortlisted','approved','declined','withdrawn')),
  reviewer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.smart_creatives_participants enable row level security;
alter table public.smart_creatives_donations enable row level security;
alter table public.smart_creatives_sponsor_interests enable row level security;
alter table public.smart_creatives_scholarship_applications enable row level security;

drop policy if exists "Public can view consented published learners" on public.smart_creatives_participants;
create policy "Public can view consented published learners"
on public.smart_creatives_participants for select to anon, authenticated
using (status = 'published' and profile_consent = true);

drop policy if exists "Admins manage smart creatives participants" on public.smart_creatives_participants;
create policy "Admins manage smart creatives participants"
on public.smart_creatives_participants for all to authenticated
using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());

drop policy if exists "Admins manage smart creatives donations" on public.smart_creatives_donations;
create policy "Admins manage smart creatives donations"
on public.smart_creatives_donations for all to authenticated
using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());

drop policy if exists "Admins manage smart creatives sponsor interests" on public.smart_creatives_sponsor_interests;
create policy "Admins manage smart creatives sponsor interests"
on public.smart_creatives_sponsor_interests for all to authenticated
using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());

drop policy if exists "Admins manage smart creatives applications" on public.smart_creatives_scholarship_applications;
create policy "Admins manage smart creatives applications"
on public.smart_creatives_scholarship_applications for all to authenticated
using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());

revoke all on public.smart_creatives_participants from anon, authenticated;
grant select on public.smart_creatives_participants to anon, authenticated;
revoke all on public.smart_creatives_donations from anon, authenticated;
revoke all on public.smart_creatives_sponsor_interests from anon, authenticated;
revoke all on public.smart_creatives_scholarship_applications from anon, authenticated;

create or replace view public.smart_creatives_public_learners
with (security_invoker = true)
as
select
  p.id, p.public_name, p.public_bio, p.track, p.public_image_url,
  p.funding_goal_minor, p.currency, p.created_at,
  coalesce(sum(d.amount_minor) filter (where d.payment_status = 'paid'), 0)::bigint as raised_minor
from public.smart_creatives_participants p
left join public.smart_creatives_donations d
  on d.participant_id = p.id and d.payment_status = 'paid' and d.currency = p.currency
where p.status = 'published' and p.profile_consent = true
group by p.id, p.public_name, p.public_bio, p.track, p.public_image_url, p.funding_goal_minor, p.currency, p.created_at;

grant select on public.smart_creatives_public_learners to anon, authenticated;
