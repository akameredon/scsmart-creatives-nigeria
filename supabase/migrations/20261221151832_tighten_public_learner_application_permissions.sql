revoke insert on table public.smart_creatives_learner_applications from anon;
grant insert (
  full_name,email,phone,location,preferred_track,participation_type,
  learning_goals,access_needs,consent_to_process,public_profile_consent
) on table public.smart_creatives_learner_applications to anon;
alter table public.smart_creatives_learner_applications
  add constraint smart_creatives_learner_applications_email_format
  check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$');
