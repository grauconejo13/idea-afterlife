-- M2.1: Supabase/Postgres persistence foundation. Apply in a disposable environment first.
begin;
create table public.creator_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80)
);
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.creator_profiles(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 160),
  summary text not null default '' check (char_length(summary) <= 500),
  category text check (category in ('Art','Community','Invention','Story','Technology')),
  status text check (status in ('Unrealized','Paused','Abandoned','Almost made','Prototype failed')),
  story text not null default '' check (char_length(story) <= 20000),
  stalled text not null default '' check (char_length(stalled) <= 10000),
  lessons text not null default '' check (char_length(lessons) <= 10000),
  remains text not null default '' check (char_length(remains) <= 10000),
  last_wish text not null default '' check (char_length(last_wish) <= 10000),
  permission text check (permission in ('View only','Inspiration welcome','Remix allowed','Collaboration wanted','Available for adoption')),
  restrictions text not null default '' check (char_length(restrictions) <= 4000),
  attribution text not null default '' check (char_length(attribution) <= 4000),
  rights_confirmed boolean not null default false,
  visibility text not null default 'draft' check (visibility in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publish_ready check (visibility = 'draft' or (
    char_length(btrim(title)) > 0 and char_length(btrim(summary)) > 0
    and category is not null and status is not null and permission is not null
    and char_length(btrim(story)) > 0 and char_length(btrim(stalled)) > 0
    and char_length(btrim(last_wish)) > 0 and rights_confirmed
  ))
);
create index ideas_owner_idx on public.ideas(owner_id);
create index ideas_public_idx on public.ideas(created_at desc) where visibility = 'published';
create function public.touch_idea_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger touch_idea_updated_at before update on public.ideas
for each row execute function public.touch_idea_updated_at();

alter table public.creator_profiles enable row level security;
alter table public.ideas enable row level security;
revoke all on public.creator_profiles, public.ideas from public, anon, authenticated;
grant select on public.creator_profiles, public.ideas to anon, authenticated;
grant insert (id, display_name), update (display_name) on public.creator_profiles to authenticated;
grant insert (title, summary, category, status, story, stalled, lessons, remains, last_wish, permission, restrictions, attribution, rights_confirmed),
  update (title, summary, category, status, story, stalled, lessons, remains, last_wish, permission, restrictions, attribution, rights_confirmed, visibility)
on public.ideas to authenticated;
create policy profile_read on public.creator_profiles for select to anon, authenticated
using (id = (select auth.uid()) or exists (select 1 from public.ideas i where i.owner_id = creator_profiles.id and i.visibility = 'published'));
create policy profile_insert on public.creator_profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profile_update on public.creator_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy ideas_public_read on public.ideas for select to anon, authenticated using (visibility = 'published');
create policy ideas_owner_read on public.ideas for select to authenticated using (owner_id = (select auth.uid()));
create policy ideas_owner_insert on public.ideas for insert to authenticated with check (owner_id = (select auth.uid()) and visibility = 'draft');
create policy ideas_owner_update on public.ideas for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
commit;
