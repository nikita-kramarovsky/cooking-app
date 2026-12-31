# Cook From Your Pantry

A personal recipe box that tells me what I can actually cook right now, from the ingredients I already have.

## What it does
- Sign up / sign in with email and password.
- Add and delete recipes, each with an ingredient list. Amounts are optional.
- Change the servings on a recipe to scale its amounts. This only changes what is shown, not the saved recipe.
- Mark the ingredients I currently have on hand (my pantry), and how much of each.
- A "Tonight" view ranks my recipes: the ones I can make right now first, then the ones I'm only a couple of ingredients short of (one or two). It says what is missing, and counts the recipes that are further off.
- New accounts start with a few recipes and pantry items.

## Data model
- `recipes`: id, user_id, name, servings, ingredients (text[]), steps
  - Each ingredient is one line with an optional amount, such as `200 g flour`, `2 eggs` or `salt`.
- `pantry_items`: id, user_id, name, amount (optional), unit
  - No amount means there is enough. An empty unit means a plain count, as in 6 eggs.
  - One row per name per user, ignoring case.
- RLS on both: `auth.uid() = user_id`. Each user only ever sees their own rows.
- Triggers on sign-up add the starter recipes and pantry items.

## The matcher
For each recipe, compare its ingredients against my pantry, at the recipe's saved servings.

- Names are normalized to lowercase, and singular and plural match.
- An ingredient is missing when it isn't in the pantry, or when the pantry has less than the recipe needs. Units are converted where possible (kg and g, tbsp and ml).
- If either side has no amount, or the units can't be compared (cloves and grams), having the ingredient is enough.

A recipe is makeable when nothing is missing. Rank by makeable first, then by fewest missing ingredients, then by name.
