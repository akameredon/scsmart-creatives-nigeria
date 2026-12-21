
drop view if exists public.smart_creatives_public_learners;
create view public.smart_creatives_public_learners as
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
