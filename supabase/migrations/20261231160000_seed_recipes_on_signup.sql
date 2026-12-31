-- Gives every new account a few starter recipes. Users can delete them.
create function public.seed_starter_recipes()
returns trigger
language plpgsql
-- Runs as the owner because the auth service has no access to public.recipes.
security definer
set search_path = ''
as $$
begin
  insert into public.recipes (user_id, name, servings, ingredients, steps)
  values
    (new.id, 'Scrambled eggs', 2,
      array['eggs', 'butter', 'salt'],
      E'Beat the eggs with the salt.\nMelt the butter over low heat.\nAdd the eggs and stir gently until just set.'),
    (new.id, 'Pancakes', 4,
      array['eggs', 'flour', 'milk', 'butter'],
      E'Whisk the eggs, flour and milk into a smooth batter.\nMelt a little butter in a pan.\nFry a ladle of batter at a time, flipping once.'),
    (new.id, 'Garlic pasta', 2,
      array['pasta', 'garlic', 'olive oil', 'salt'],
      E'Boil the pasta in salted water.\nGently fry the sliced garlic in the olive oil.\nToss the pasta in the garlic oil.'),
    (new.id, 'Tomato pasta', 2,
      array['pasta', 'tomatoes', 'garlic', 'olive oil', 'salt'],
      E'Fry the garlic in the olive oil.\nAdd the chopped tomatoes and salt, and simmer for 15 minutes.\nBoil the pasta and stir it into the sauce.'),
    (new.id, 'Grilled cheese', 1,
      array['bread', 'cheese', 'butter'],
      E'Butter the outside of the bread.\nPut the cheese between the slices.\nFry over medium heat until golden on both sides.');
  return new;
end;
$$;

revoke execute on function public.seed_starter_recipes() from public, anon, authenticated;

create trigger seed_starter_recipes_on_signup
  after insert on auth.users
  for each row execute function public.seed_starter_recipes();
