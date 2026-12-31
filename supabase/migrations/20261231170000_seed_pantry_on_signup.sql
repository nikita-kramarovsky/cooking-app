-- Gives every new account a few pantry staples, so the Tonight view has
-- something to rank from the start. Users can remove them.
create function public.seed_starter_pantry()
returns trigger
language plpgsql
-- Runs as the owner because the auth service has no access to public.pantry_items.
security definer
set search_path = ''
as $$
begin
  insert into public.pantry_items (user_id, name)
  values
    (new.id, 'eggs'),
    (new.id, 'butter'),
    (new.id, 'salt'),
    (new.id, 'olive oil');
  return new;
end;
$$;

revoke execute on function public.seed_starter_pantry() from public, anon, authenticated;

create trigger seed_starter_pantry_on_signup
  after insert on auth.users
  for each row execute function public.seed_starter_pantry();
