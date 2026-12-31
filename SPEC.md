# Cook From Your Pantry

A personal recipe box that tells me what I can actually cook right now, from the ingredients I already have.

## What it does
- Sign up / sign in with email and password.
- Add recipes, each with an ingredient list.
- Mark the ingredients I currently have on hand (my pantry).
- A "Tonight" view ranks my recipes: the ones I can make right now first, then the ones I'm only a couple of ingredients short of.

## Data model
- `recipes`: id, user_id, name, servings, ingredients (text[]), steps
- `pantry_items`: id, user_id, name
- RLS on both: `auth.uid() = user_id`. Each user only ever sees their own rows.

## The matcher
For each recipe, compare its ingredients against my pantry (normalized to lowercase). A recipe is makeable when nothing is missing. Rank by makeable first, then by fewest missing ingredients, then by name.
