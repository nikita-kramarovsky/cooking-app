create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  servings integer not null default 1 check (servings > 0),
  ingredients text[] not null default '{}',
  steps text not null default ''
);

create index recipes_user_id_idx on public.recipes (user_id);

create table public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null
);

-- One row per ingredient per user, ignoring case. Also covers lookups by user_id.
create unique index pantry_items_user_id_name_idx
  on public.pantry_items (user_id, lower(name));

alter table public.recipes enable row level security;
alter table public.pantry_items enable row level security;

create policy "Users manage their own recipes"
  on public.recipes for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own pantry items"
  on public.pantry_items for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.recipes, public.pantry_items to authenticated;
