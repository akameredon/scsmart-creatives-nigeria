
create table if not exists public.smart_creatives_learner_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 254),
  phone text not null check (char_length(trim(phone)) between 7 and 30),
  location text not null check (char_length(trim(location)) between 2 and 120),
  preferred_track text not null check (preferred_track in (
    'Smartphone Graphic Design',
    'Canva & Social Media Design',
    'AI Creative',
    'Digital Illustration',
    'Freelancing & Client Acquisition'
  )),
  participation_type text not null check (participation_type in ('learner_contribution', 'scholarship')),
  learning_goals text not null check (char_length(trim(learning_goals)) between 10 and 1500),
  access_needs text check (access_needs is null or char_length(access_needs) <= 1000),
  consent_to_process boolean not null default false,
  public_profile_consent boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','declined','withdrawn')),
  reviewer_notes text,
  participant_id uuid references public.smart_creatives_participants(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint smart_creatives_application_processing_consent check (consent_to_process = true)
);

create index if not exists smart_creatives_learner_applications_created_at_idx
  on public.smart_creatives_learner_applications (created_at desc);
create index if not exists smart_creatives_learner_applications_status_idx
  on public.smart_creatives_learner_applications (status, created_at desc);

alter table public.smart_creatives_learner_applications enable row level security;

revoke all privileges on table public.smart_creatives_learner_applications from anon, public;
revoke all privileges on table public.smart_creatives_learner_applications from authenticated;
grant insert on table public.smart_creatives_learner_applications to anon;
grant select, update on table public.smart_creatives_learner_applications to authenticated;

drop policy if exists "Public can submit learner applications" on public.smart_creatives_learner_applications;
create policy "Public can submit learner applications"
on public.smart_creatives_learner_applications
for insert to anon
with check (
  consent_to_process = true
  and status = 'submitted'
  and participant_id is null
  and reviewed_by is null
  and reviewed_at is null
  and reviewer_notes is null
);

drop policy if exists "Admins read learner applications" on public.smart_creatives_learner_applications;
create policy "Admins read learner applications"
on public.smart_creatives_learner_applications
for select to authenticated
using (public.smart_creatives_is_admin());

drop policy if exists "Admins update learner applications" on public.smart_creatives_learner_applications;
create policy "Admins update learner applications"
on public.smart_creatives_learner_applications
for update to authenticated
using (public.smart_creatives_is_admin())
with check (public.smart_creatives_is_admin());

create or replace function public.smart_creatives_review_learner_application(
  p_application_id uuid,
  p_status text,
  p_reviewer_notes text default null,
  p_create_learner boolean default false
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  app public.smart_creatives_learner_applications%rowtype;
  new_participant_id uuid := null;
begin
  if not public.smart_creatives_is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_status not in ('under_review','approved','declined','withdrawn') then
    raise exception 'Invalid application status';
  end if;

  if p_status = 'approved' and not p_create_learner then
    raise exception 'Approval must create the learner draft in the same transaction';
  end if;

  select * into app
  from public.smart_creatives_learner_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'Application not found';
  end if;

  if app.participant_id is not null then
    raise exception 'A learner record already exists for this application';
  end if;

  if p_create_learner then
    if p_status <> 'approved' then
      raise exception 'A learner draft can only be created when approving the application';
    end if;

    insert into public.smart_creatives_participants (
      public_name, track, profile_consent, status
    ) values (
      app.full_name, app.preferred_track, app.public_profile_consent, 'draft'
    )
    returning id into new_participant_id;
  end if;

  update public.smart_creatives_learner_applications
  set status = p_status,
      reviewer_notes = p_reviewer_notes,
      participant_id = coalesce(new_participant_id, participant_id),
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      updated_at = now()
  where id = p_application_id;

  insert into public.smart_creatives_audit_events (
    actor_id, action, entity_type, entity_id, summary, metadata
  ) values (
    auth.uid(),
    'learner_application_' || p_status,
    'learner_application',
    p_application_id,
    'Learner application status changed to ' || p_status,
    jsonb_build_object('participant_id', new_participant_id)
  );

  if new_participant_id is not null then
    insert into public.smart_creatives_audit_events (
      actor_id, action, entity_type, entity_id, summary, metadata
    ) values (
      auth.uid(),
      'learner_draft_created',
      'participant',
      new_participant_id,
      'Learner draft created from an approved self-registration application',
      jsonb_build_object('application_id', p_application_id)
    );
  end if;

  return new_participant_id;
end;
$$;

revoke all on function public.smart_creatives_review_learner_application(uuid,text,text,boolean) from public, anon;
grant execute on function public.smart_creatives_review_learner_application(uuid,text,text,boolean) to authenticated;
