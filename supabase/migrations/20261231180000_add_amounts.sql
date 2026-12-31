-- How much of each pantry item is on hand. A null amount means "some".
-- unit is '' for plain counts, as in 6 eggs.
alter table public.pantry_items
  add column amount numeric check (amount > 0),
  add column unit text not null default '';

-- The sign-up triggers keep pointing at these functions, so replacing the
-- bodies is enough. Only accounts created from now on are affected.
create or replace function public.seed_starter_recipes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.recipes (user_id, name, servings, ingredients, steps)
  values
    (new.id, 'Scrambled eggs', 2,
      array['4 eggs', '20 g butter', '1 pinch salt'],
      E'Beat the eggs with the salt.\nMelt the butter over low heat.\nAdd the eggs and stir gently until just set.'),
    (new.id, 'Pancakes', 4,
      array['2 eggs', '200 g flour', '300 ml milk', '30 g butter'],
      E'Whisk the eggs, flour and milk into a smooth batter.\nMelt a little butter in a pan.\nFry a ladle of batter at a time, flipping once.'),
    (new.id, 'Garlic pasta', 2,
      array['200 g pasta', '4 cloves garlic', '4 tbsp olive oil', 'salt'],
      E'Boil the pasta in salted water.\nGently fry the sliced garlic in the olive oil.\nToss the pasta in the garlic oil.'),
    (new.id, 'Tomato pasta', 2,
      array['200 g pasta', '400 g tomatoes', '2 cloves garlic', '2 tbsp olive oil', 'salt'],
      E'Fry the garlic in the olive oil.\nAdd the chopped tomatoes and salt, and simmer for 15 minutes.\nBoil the pasta and stir it into the sauce.'),
    (new.id, 'Grilled cheese', 1,
      array['2 slices bread', '60 g cheese', '10 g butter'],
      E'Butter the outside of the bread.\nPut the cheese between the slices.\nFry over medium heat until golden on both sides.');
  return new;
end;
$$;

create or replace function public.seed_starter_pantry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.pantry_items (user_id, name, amount, unit)
  values
    (new.id, 'eggs', 6, ''),
    (new.id, 'butter', 250, 'g'),
    (new.id, 'salt', null, ''),
    (new.id, 'olive oil', 500, 'ml');
  return new;
end;
$$;
