-- Run in Supabase SQL Editor. One project = one fictional training group.
begin;
create table if not exists public.gc_members(
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null,
 role text not null default 'pending' check(role in ('pending','citizen','hospital','driver','traffic','command','admin','disabled')),
 joined timestamptz not null default now()
);
create table if not exists public.gc_cases(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.gc_members(id),
 hospital_id uuid references public.gc_members(id),
 driver_id uuid references public.gc_members(id),
 pickup integer not null check(pickup between 0 and 7),
 category integer not null check(category between 0 and 3),
 priority integer not null check(priority between 1 and 5),
 destination integer check(destination between 0 and 2),
 stage text not null default 'waiting' check(stage in ('waiting','assigned','accepted','corridor','arrived','handover','received','cancelled')),
 prepared boolean not null default false,
 rating integer check(rating between 1 and 5),
 created timestamptz not null default now(),
 updated timestamptz not null default now()
);
alter table public.gc_cases add column if not exists corridor_at timestamptz;
alter table public.gc_members add column if not exists checked_at timestamptz;
create unique index if not exists gc_active_driver on public.gc_cases(driver_id) where stage not in ('received','cancelled');
create unique index if not exists gc_active_owner on public.gc_cases(owner_id) where stage not in ('received','cancelled');
create table if not exists public.gc_facilities(
 id integer primary key check(id between 0 and 2), beds integer not null check(beds between 0 and 999),
 updated timestamptz not null default now()
);
create table if not exists public.gc_roads(
 id integer primary key check(id between 0 and 7), mode text not null check(mode in ('Auto','Hold','Roadblock','Accident','Failure')),
 density integer not null check(density between 0 and 100), updated timestamptz not null default now()
);
create table if not exists public.gc_log(
 id bigint generated always as identity primary key, actor uuid not null, event text not null,
 target text, stamp timestamptz not null default now()
);
alter table public.gc_members enable row level security;
alter table public.gc_cases enable row level security;
alter table public.gc_facilities enable row level security;
alter table public.gc_roads enable row level security;
alter table public.gc_log enable row level security;
revoke all on public.gc_members,public.gc_cases,public.gc_facilities,public.gc_roads,public.gc_log from public,anon,authenticated;

-- No direct browser table access. All transitions are checked inside one transaction.
create or replace function public.gc_workspace(op text, data jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 me uuid := auth.uid();
 my_role text;
 target_id uuid;
 unit_id uuid;
 item public.gc_cases%rowtype;
 result jsonb;
 idx integer;
 event_target text;
begin
 if me is null then raise exception 'Sign in required'; end if;
 if op='join' then
  insert into public.gc_members(id,email)
    select id,email from auth.users where id=me and email_confirmed_at is not null and email is not null
    on conflict(id) do update set email=excluded.email;
 end if;
 select role into my_role from public.gc_members where id=me for share;
 if my_role is null then raise exception 'Confirm your email and sign in again'; end if;
 if op in ('join','state') then
  result:=jsonb_build_object('id',me,'role',my_role);
  if my_role in ('pending','disabled') then return result; end if;
  result:=result||jsonb_build_object(
   'checkins',case when my_role='admin' then coalesce((select jsonb_agg(distinct jsonb_build_object('role',role))
       from public.gc_members where role not in ('pending','disabled') and checked_at>now()-interval '15 minutes'),'[]'::jsonb) else '[]'::jsonb end,
   'cases',coalesce((select jsonb_agg(t order by t.created desc) from (
    select c.id,c.pickup,c.category,c.priority,c.destination,c.stage,c.prepared,c.rating,c.created,c.updated,c.corridor_at,
      c.hospital_id,c.driver_id
    from public.gc_cases c where
     (my_role='citizen' and c.owner_id=me) or (my_role='driver' and c.driver_id=me)
     or (my_role='hospital' and (c.stage='waiting' or c.hospital_id=me))
     or my_role in ('admin','command') or (my_role='traffic' and c.stage in ('accepted','corridor','arrived'))
    order by (c.stage in ('received','cancelled')),c.created desc limit 200
   ) t),'[]'::jsonb),
   'roads',coalesce((select jsonb_agg(r) from public.gc_roads r where r.updated>now()-interval '15 minutes'),'[]'::jsonb),
   'facilities',coalesce((select jsonb_agg(f) from public.gc_facilities f),'[]'::jsonb));
  if my_role in ('admin','hospital','command') then
   result:=result||jsonb_build_object('members',coalesce((select jsonb_agg(m order by m.email)
    from (select u.id,u.email,u.role,exists(select 1 from public.gc_cases c where c.driver_id=u.id and c.stage not in ('received','cancelled')) as busy
      from public.gc_members u where my_role='admin' or u.role='driver') m),'[]'::jsonb));
  end if;
  if my_role='admin' then
   result:=result||jsonb_build_object('events',coalesce((select jsonb_agg(e order by e.id desc)
    from (select * from public.gc_log order by id desc limit 50) e),'[]'::jsonb));
  end if;
  return result;
 end if;
 if my_role in ('pending','disabled') then raise exception 'Approval required'; end if;
 if op='checkin' then
  update public.gc_members set checked_at=now() where id=me;
  event_target:=my_role;
 elsif op='role' and my_role='admin' then
  target_id:=(data->>'id')::uuid;
  if target_id=me or data->>'role' not in ('citizen','driver','hospital','traffic','command','disabled') then
   raise exception 'Invalid role change';
  end if;
  perform 1 from public.gc_members where id=target_id and role<>'admin' for update;
  if not found then raise exception 'Member unavailable'; end if;
  if exists(select 1 from public.gc_cases where stage not in ('received','cancelled')
    and target_id in (owner_id,driver_id,hospital_id)) then raise exception 'Finish active trip first'; end if;
  update public.gc_members set checked_at=null,role=data->>'role' where id=target_id;
  event_target:=target_id::text||' '||(data->>'role');
 elsif op='request' and my_role='citizen' then
  insert into public.gc_cases(owner_id,pickup,category,priority)
   values(me,(data->>'pickup')::int,(data->>'category')::int,(data->>'priority')::int) returning id into target_id;
 elsif op='road' and my_role='traffic' then
  idx:=(data->>'id')::int;
  insert into public.gc_roads(id,mode,density) values(idx,data->>'mode',(data->>'density')::int)
   on conflict(id) do update set mode=excluded.mode,density=excluded.density,updated=now();
  event_target:=idx::text||' '||(data->>'mode');
 elsif op='capacity' and my_role='hospital' then
  idx:=(data->>'id')::int;
  insert into public.gc_facilities(id,beds) values(idx,(data->>'beds')::int)
   on conflict(id) do update set beds=excluded.beds,updated=now();
  event_target:=idx::text;
 else
  target_id:=(data->>'id')::uuid;
  select * into item from public.gc_cases where id=target_id for update;
  if not found then raise exception 'Trip unavailable'; end if;
  if op='cancel' and my_role='citizen' and item.owner_id=me and item.stage='waiting' then
   item.stage:='cancelled';
  elsif op='assign' and my_role='hospital' and item.stage='waiting' then
   unit_id:=(data->>'driver')::uuid;
   perform 1 from public.gc_members where id=unit_id and role='driver' for share;
   if not found then raise exception 'Select an approved driver'; end if;
   item.destination:=(data->>'destination')::int;
   if item.destination is null then raise exception 'Choose destination'; end if;
   item.hospital_id:=me; item.driver_id:=unit_id; item.stage:='assigned';
  elsif my_role='driver' and item.driver_id=me and
   ((item.stage='assigned' and op='accepted') or (item.stage='accepted' and op='corridor')
   or (item.stage='corridor' and op='arrived') or (item.stage='arrived' and op='handover')) then
   item.stage:=op;
  elsif my_role='hospital' and item.hospital_id=me and op='prepare' and not item.prepared
    and item.stage in ('assigned','accepted','corridor','arrived','handover') then
   item.prepared:=true;
  elsif my_role='hospital' and item.hospital_id=me and op='received' and item.stage='handover' then
   item.stage:='received';
  elsif my_role='citizen' and item.owner_id=me and op='rate' and item.stage='received'
    and item.rating is null and data->>'rating' is not null then
   item.rating:=(data->>'rating')::int;
  else raise exception 'Action unavailable. Refresh the trip.'; end if;
  update public.gc_cases set hospital_id=item.hospital_id,driver_id=item.driver_id,destination=item.destination,
   corridor_at=case when op='corridor' then now() else item.corridor_at end,
   stage=item.stage,prepared=item.prepared,rating=item.rating,updated=now() where id=target_id;
 end if;
 insert into public.gc_log(actor,event,target) values(me,op,coalesce(event_target,target_id::text));
 return jsonb_build_object('ok',true);
end; $$;
revoke all on function public.gc_workspace(text,jsonb) from public,anon;
grant execute on function public.gc_workspace(text,jsonb) to authenticated;
do $check$
begin
 if has_function_privilege('anon','public.gc_workspace(text,jsonb)','execute')
  or not has_function_privilege('authenticated','public.gc_workspace(text,jsonb)','execute')
  or has_table_privilege('authenticated','public.gc_members','update')
  or has_table_privilege('anon','public.gc_cases','select') then
  raise exception 'Check grants on the training workspace';
 end if;
end; $check$;
commit;
select 'GreenCorridor workspace installed' as result;
