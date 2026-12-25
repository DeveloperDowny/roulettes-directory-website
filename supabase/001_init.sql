-- Roulette Directory. Shares the knew-it project, so everything is prefixed roulette_.
-- The site reads roulette_lists with the publishable key. Every write goes through a
-- security definer function that needs the server secret, so browsers can't write directly.

create table public.roulette_lists (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  emoji text not null default '🎲',
  tagline text not null,
  category text not null check (category in ('calm','health','learn','business','people','reflect')),
  items text not null,               -- one per line: "Option, weight"
  note text,                         -- small print, e.g. credits
  maker_name text,
  maker_url text check (maker_url ~* '^https?://'),
  featured boolean not null default false,  -- tick this by hand once someone has paid
  votes integer not null default 0,
  spins integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.roulette_submissions (
  id bigint generated always as identity primary key,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  name text not null check (char_length(name) between 3 and 60),
  emoji text not null default '🎲' check (char_length(emoji) <= 16),
  tagline text not null check (char_length(tagline) between 10 and 140),
  category text not null check (category in ('calm','health','learn','business','people','reflect')),
  items text not null check (char_length(items) between 3 and 20000),
  note text,
  maker_name text check (char_length(maker_name) <= 60),
  maker_url text check (maker_url ~* '^https?://' and char_length(maker_url) <= 300),
  email text check (char_length(email) <= 200),
  wants_featured boolean not null default false,
  ip_hash text,
  list_id bigint references public.roulette_lists(id) on delete set null,
  created_at timestamptz not null default now()
);
create index roulette_submissions_list_id_idx on public.roulette_submissions (list_id);
create index roulette_submissions_ip_idx on public.roulette_submissions (ip_hash, created_at);

create table public.roulette_votes (
  list_id bigint not null references public.roulette_lists(id) on delete cascade,
  voter uuid not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  primary key (list_id, voter)
);
create index roulette_votes_ip_idx on public.roulette_votes (list_id, ip_hash);

create table public.roulette_secrets (
  name text primary key,
  sha256 text not null
);

alter table public.roulette_lists enable row level security;
alter table public.roulette_submissions enable row level security;
alter table public.roulette_votes enable row level security;
alter table public.roulette_secrets enable row level security;

revoke all on public.roulette_lists, public.roulette_submissions, public.roulette_votes, public.roulette_secrets from anon, authenticated;
grant select on public.roulette_lists to anon, authenticated;
create policy "anyone can read roulettes" on public.roulette_lists for select to anon, authenticated using (true);

create function public.roulette_check_secret(p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.roulette_secrets
                 where name = 'server' and sha256 = encode(sha256(convert_to(p_secret, 'utf8')), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;
revoke execute on function public.roulette_check_secret(text) from public, anon, authenticated;

create function public.roulette_submit(
  p_secret text, p_ip_hash text, p_name text, p_emoji text, p_tagline text, p_category text, p_items text,
  p_maker_name text default null, p_maker_url text default null, p_email text default null,
  p_wants_featured boolean default false, p_note text default null
) returns text language plpgsql security definer set search_path = '' as $$
begin
  perform public.roulette_check_secret(p_secret);
  if p_ip_hash is not null then
    if (select count(*) from public.roulette_submissions
        where ip_hash = p_ip_hash and created_at > now() - interval '1 day') >= 5
       or (select count(*) from public.roulette_submissions where status = 'pending') >= 500 then
      return 'limited';
    end if;
  end if;
  insert into public.roulette_submissions (name, emoji, tagline, category, items, note, maker_name, maker_url, email, wants_featured, ip_hash)
  values (p_name, coalesce(nullif(p_emoji, ''), '🎲'), p_tagline, p_category, p_items, p_note,
          nullif(p_maker_name, ''), nullif(p_maker_url, ''), nullif(p_email, ''), p_wants_featured, p_ip_hash);
  return 'ok';
end $$;

-- Toggles a vote. Returns the new count and whether this visitor now has a vote.
create function public.roulette_vote(p_secret text, p_slug text, p_voter uuid, p_ip_hash text)
returns table (votes integer, voted boolean) language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_votes integer; v_voted boolean := false;
begin
  perform public.roulette_check_secret(p_secret);
  select l.id into v_id from public.roulette_lists l where l.slug = p_slug for update;
  if v_id is null then return; end if;
  delete from public.roulette_votes v where v.list_id = v_id and v.voter = p_voter;
  if not found and (select count(*) from public.roulette_votes v where v.list_id = v_id and v.ip_hash = p_ip_hash) < 3 then
    insert into public.roulette_votes (list_id, voter, ip_hash) values (v_id, p_voter, p_ip_hash);
    v_voted := true;
  end if;
  update public.roulette_lists l
     set votes = (select count(*) from public.roulette_votes v where v.list_id = v_id)
   where l.id = v_id returning l.votes into v_votes;
  return query select v_votes, v_voted;
end $$;

create function public.roulette_spin(p_secret text, p_slug text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.roulette_check_secret(p_secret);
  update public.roulette_lists set spins = spins + 1 where slug = p_slug;
end $$;

revoke execute on function public.roulette_submit(text,text,text,text,text,text,text,text,text,text,boolean,text) from public;
revoke execute on function public.roulette_vote(text,text,uuid,text) from public;
revoke execute on function public.roulette_spin(text,text) from public;
grant execute on function public.roulette_submit(text,text,text,text,text,text,text,text,text,text,boolean,text) to anon;
grant execute on function public.roulette_vote(text,text,uuid,text) to anon;
grant execute on function public.roulette_spin(text,text) to anon;

-- Approving = changing status to "approved" in the table editor. This publishes the roulette.
create function public.roulette_publish() returns trigger
language plpgsql set search_path = '' as $$
declare v_base text; v_slug text; n integer := 1;
begin
  v_base := coalesce(nullif(trim(both '-' from regexp_replace(lower(new.name), '[^a-z0-9]+', '-', 'g')), ''), 'roulette');
  v_slug := v_base;
  while exists (select 1 from public.roulette_lists where slug = v_slug) loop
    n := n + 1; v_slug := v_base || '-' || n;
  end loop;
  insert into public.roulette_lists (slug, name, emoji, tagline, category, items, note, maker_name, maker_url)
  values (v_slug, new.name, new.emoji, new.tagline, new.category, new.items, new.note, new.maker_name, new.maker_url)
  returning id into new.list_id;
  return new;
end $$;
revoke execute on function public.roulette_publish() from public, anon, authenticated;
create trigger roulette_publish before update on public.roulette_submissions
  for each row when (new.status = 'approved' and old.status <> 'approved' and new.list_id is null)
  execute function public.roulette_publish();
