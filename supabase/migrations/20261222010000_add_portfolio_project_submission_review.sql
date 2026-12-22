create table if not exists public.smart_creatives_project_submissions (
  id uuid primary key default gen_random_uuid(),
  learner_name text not null check (char_length(trim(learner_name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 254),
  project_title text not null check (char_length(trim(project_title)) between 3 and 140),
  track text not null check (char_length(trim(track)) between 2 and 120),
  website_url text not null check (website_url ~* '^https?://[^[:space:]]+$' and char_length(website_url) <= 2048),
  project_summary text not null check (char_length(trim(project_summary)) between 20 and 1500),
  consent_to_review boolean not null default false check (consent_to_review = true),
  status text not null default 'submitted' check (status in ('submitted','in_review','approved','changes_requested','rejected')),
  reviewer_notes text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.smart_creatives_project_submissions enable row level security;
grant insert on public.smart_creatives_project_submissions to anon, authenticated;
grant select, update on public.smart_creatives_project_submissions to authenticated;
create policy "Public can submit portfolio projects for review"
on public.smart_creatives_project_submissions for insert
to anon, authenticated
with check (consent_to_review = true and status = 'submitted' and reviewer_notes is null and reviewed_by is null and reviewed_at is null);
create policy "Admins can read project submissions"
on public.smart_creatives_project_submissions for select
to authenticated using (public.smart_creatives_is_admin());
create policy "Admins can review project submissions"
on public.smart_creatives_project_submissions for update
to authenticated using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());
create index if not exists smart_creatives_project_submissions_status_created_idx
on public.smart_creatives_project_submissions(status, created_at desc);
