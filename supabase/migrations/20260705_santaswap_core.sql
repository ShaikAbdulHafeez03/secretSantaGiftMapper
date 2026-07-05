-- SantaSwap core schema.
-- Tables are fully locked (RLS on, no policies); the client talks only to the
-- SECURITY DEFINER functions below, keyed by secret tokens.

create extension if not exists pgcrypto;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  host_name text not null check (char_length(host_name) between 1 and 50),
  budget text check (budget is null or char_length(budget) <= 40),
  exchange_date date,
  notes text check (notes is null or char_length(notes) <= 500),
  join_code text not null unique,
  host_token uuid not null default gen_random_uuid(),
  status text not null default 'open' check (status in ('open','drawn')),
  created_at timestamptz not null default now()
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  wishlist text check (wishlist is null or char_length(wishlist) <= 300),
  token uuid not null default gen_random_uuid(),
  status text not null default 'pending' check (status in ('pending','approved','removed')),
  receiver_id uuid references public.participants(id),
  created_at timestamptz not null default now()
);

create index participants_event_idx on public.participants(event_id);

alter table public.events enable row level security;
alter table public.participants enable row level security;

create or replace function public.generate_join_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from events where join_code = code);
  end loop;
  return code;
end;
$$;

create or replace function public.create_event(
  p_name text,
  p_host_name text,
  p_budget text default null,
  p_exchange_date date default null,
  p_notes text default null,
  p_host_joins boolean default true,
  p_host_wishlist text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event events;
  v_participant participants;
begin
  insert into events (name, host_name, budget, exchange_date, notes, join_code)
  values (trim(p_name), trim(p_host_name), nullif(trim(p_budget), ''), p_exchange_date, nullif(trim(p_notes), ''), generate_join_code())
  returning * into v_event;

  if p_host_joins then
    insert into participants (event_id, name, wishlist, status)
    values (v_event.id, trim(p_host_name), nullif(trim(p_host_wishlist), ''), 'approved')
    returning * into v_participant;
  end if;

  return json_build_object(
    'event_id', v_event.id,
    'join_code', v_event.join_code,
    'host_token', v_event.host_token,
    'participant_token', v_participant.token
  );
end;
$$;

create or replace function public.get_event_public(p_join_code text)
returns json
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_event events;
  v_count int;
begin
  select * into v_event from events where join_code = upper(trim(p_join_code));
  if not found then
    raise exception 'EVENT_NOT_FOUND';
  end if;
  select count(*) into v_count from participants
    where event_id = v_event.id and status = 'approved';
  return json_build_object(
    'name', v_event.name,
    'host_name', v_event.host_name,
    'budget', v_event.budget,
    'exchange_date', v_event.exchange_date,
    'notes', v_event.notes,
    'status', v_event.status,
    'approved_count', v_count
  );
end;
$$;

create or replace function public.join_event(
  p_join_code text,
  p_name text,
  p_wishlist text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event events;
  v_participant participants;
begin
  select * into v_event from events where join_code = upper(trim(p_join_code));
  if not found then
    raise exception 'EVENT_NOT_FOUND';
  end if;
  if v_event.status <> 'open' then
    raise exception 'EVENT_LOCKED';
  end if;
  if exists (
    select 1 from participants
    where event_id = v_event.id
      and lower(name) = lower(trim(p_name))
      and status <> 'removed'
  ) then
    raise exception 'NAME_TAKEN';
  end if;

  insert into participants (event_id, name, wishlist)
  values (v_event.id, trim(p_name), nullif(trim(p_wishlist), ''))
  returning * into v_participant;

  return json_build_object(
    'participant_token', v_participant.token,
    'event_name', v_event.name
  );
end;
$$;

create or replace function public.get_host_view(p_event_id uuid, p_host_token uuid)
returns json
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_event events;
begin
  select * into v_event from events
    where id = p_event_id and host_token = p_host_token;
  if not found then
    raise exception 'NOT_AUTHORIZED';
  end if;
  return json_build_object(
    'event', json_build_object(
      'id', v_event.id,
      'name', v_event.name,
      'host_name', v_event.host_name,
      'budget', v_event.budget,
      'exchange_date', v_event.exchange_date,
      'notes', v_event.notes,
      'join_code', v_event.join_code,
      'status', v_event.status,
      'created_at', v_event.created_at
    ),
    'participants', coalesce((
      select json_agg(json_build_object(
        'id', p.id,
        'name', p.name,
        'wishlist', p.wishlist,
        'status', p.status,
        'joined_at', p.created_at
      ) order by p.created_at)
      from participants p
      where p.event_id = v_event.id and p.status <> 'removed'
    ), '[]'::json)
  );
end;
$$;

create or replace function public.set_participant_status(
  p_event_id uuid,
  p_host_token uuid,
  p_participant_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event events;
begin
  if p_status not in ('approved', 'removed') then
    raise exception 'INVALID_STATUS';
  end if;
  select * into v_event from events
    where id = p_event_id and host_token = p_host_token;
  if not found then
    raise exception 'NOT_AUTHORIZED';
  end if;
  if v_event.status <> 'open' then
    raise exception 'EVENT_LOCKED';
  end if;
  update participants
    set status = p_status
    where id = p_participant_id and event_id = v_event.id;
end;
$$;

create or replace function public.draw_names(p_event_id uuid, p_host_token uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event events;
  v_count int;
begin
  select * into v_event from events
    where id = p_event_id and host_token = p_host_token
    for update;
  if not found then
    raise exception 'NOT_AUTHORIZED';
  end if;
  if v_event.status <> 'open' then
    raise exception 'ALREADY_DRAWN';
  end if;
  select count(*) into v_count from participants
    where event_id = v_event.id and status = 'approved';
  if v_count < 2 then
    raise exception 'NOT_ENOUGH_PARTICIPANTS';
  end if;

  -- Single random cycle: everyone gives to the next person in a shuffled ring,
  -- which guarantees nobody draws themselves.
  with ordered as (
    select id,
           row_number() over (order by random()) as rn,
           count(*) over () as total
    from participants
    where event_id = v_event.id and status = 'approved'
  )
  update participants p
  set receiver_id = nxt.id
  from ordered cur
  join ordered nxt on nxt.rn = (cur.rn % cur.total) + 1
  where p.id = cur.id;

  update events set status = 'drawn' where id = v_event.id;

  return json_build_object('drawn', true, 'count', v_count);
end;
$$;

create or replace function public.get_my_view(p_token uuid)
returns json
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_participant participants;
  v_event events;
  v_receiver participants;
  v_count int;
begin
  select * into v_participant from participants where token = p_token;
  if not found then
    raise exception 'NOT_FOUND';
  end if;
  select * into v_event from events where id = v_participant.event_id;
  select count(*) into v_count from participants
    where event_id = v_event.id and status = 'approved';

  if v_event.status = 'drawn' and v_participant.status = 'approved'
     and v_participant.receiver_id is not null then
    select * into v_receiver from participants where id = v_participant.receiver_id;
  end if;

  return json_build_object(
    'event', json_build_object(
      'name', v_event.name,
      'host_name', v_event.host_name,
      'budget', v_event.budget,
      'exchange_date', v_event.exchange_date,
      'notes', v_event.notes,
      'status', v_event.status,
      'join_code', v_event.join_code,
      'approved_count', v_count
    ),
    'me', json_build_object(
      'name', v_participant.name,
      'status', v_participant.status
    ),
    'receiver', case
      when v_receiver.id is not null then json_build_object(
        'name', v_receiver.name,
        'wishlist', v_receiver.wishlist
      )
      else null
    end
  );
end;
$$;

-- generate_join_code is an internal helper, not part of the client API
revoke execute on function public.generate_join_code() from public, anon, authenticated;
