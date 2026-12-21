
create table if not exists public.smart_creatives_public_funding_totals (
  participant_id uuid not null references public.smart_creatives_participants(id) on delete cascade,
  currency text not null,
  raised_minor bigint not null default 0 check (raised_minor >= 0),
  updated_at timestamptz not null default now(),
  primary key (participant_id, currency)
);

alter table public.smart_creatives_public_funding_totals enable row level security;
revoke all on public.smart_creatives_public_funding_totals from anon, authenticated;
grant select on public.smart_creatives_public_funding_totals to anon, authenticated;

drop policy if exists "Public can read aggregate learner funding totals" on public.smart_creatives_public_funding_totals;
create policy "Public can read aggregate learner funding totals"
on public.smart_creatives_public_funding_totals
for select to anon, authenticated
using (true);

create or replace function public.smart_creatives_sync_public_funding_total()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  if tg_op = 'DELETE' then
    if old.payment_status = 'paid' and old.participant_id is not null then
      update public.smart_creatives_public_funding_totals
         set raised_minor = greatest(0, raised_minor - old.amount_minor),
             updated_at = now()
       where participant_id = old.participant_id and currency = old.currency;
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' then
    if old.payment_status = 'paid' and old.participant_id is not null then
      update public.smart_creatives_public_funding_totals
         set raised_minor = greatest(0, raised_minor - old.amount_minor),
             updated_at = now()
       where participant_id = old.participant_id and currency = old.currency;
    end if;
  end if;

  if new.payment_status = 'paid' and new.participant_id is not null then
    insert into public.smart_creatives_public_funding_totals
      (participant_id, currency, raised_minor, updated_at)
    values (new.participant_id, new.currency, new.amount_minor, now())
    on conflict (participant_id, currency)
    do update set
      raised_minor = public.smart_creatives_public_funding_totals.raised_minor + excluded.raised_minor,
      updated_at = now();
  end if;

  return new;
end;
$function$;

revoke all on function public.smart_creatives_sync_public_funding_total() from public, anon, authenticated;

drop trigger if exists smart_creatives_sync_public_funding_total on public.smart_creatives_donations;
create trigger smart_creatives_sync_public_funding_total
after insert or update or delete on public.smart_creatives_donations
for each row execute function public.smart_creatives_sync_public_funding_total();

insert into public.smart_creatives_public_funding_totals (participant_id, currency, raised_minor, updated_at)
select participant_id, currency, sum(amount_minor)::bigint, now()
from public.smart_creatives_donations
where payment_status = 'paid' and participant_id is not null
group by participant_id, currency
on conflict (participant_id, currency)
do update set raised_minor = excluded.raised_minor, updated_at = now();

create or replace view public.smart_creatives_public_learners
with (security_invoker = true)
as
select
  p.id,
  p.public_name,
  p.public_bio,
  p.track,
  p.public_image_url,
  p.funding_goal_minor,
  p.currency,
  p.created_at,
  coalesce(t.raised_minor, 0)::bigint as raised_minor
from public.smart_creatives_participants p
left join public.smart_creatives_public_funding_totals t
  on t.participant_id = p.id and t.currency = p.currency
where p.status = 'published' and p.profile_consent = true;

alter function public.smart_creatives_is_admin() set search_path = public, pg_temp;
