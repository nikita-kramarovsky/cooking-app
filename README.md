# Cook From Your Pantry

A personal recipe box that shows what you can cook right now with the ingredients you already have.

**Live app:** https://boisterous-moxie-493549.netlify.app/

Sign up with any email and password. New accounts start with a few recipes and pantry items.

- **Tonight** ranks your recipes: the ones you can make first, then the ones missing one or two ingredients, with what to buy.
- **Recipes** holds your recipes. Change the servings on any recipe to scale its amounts.
- **Pantry** lists what you have on hand and how much of it.

Built with Vite, React, TypeScript, Tailwind and Supabase. It is a static app with no backend server.

## Setup

You need Node 22 and a [Supabase](https://supabase.com) project.

1. Install the dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your project's URL and anon (publishable) key. Never use the secret or `service_role` key, because these values end up in the browser.

3. Create the tables, access rules and starter data:

   ```sh
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push --remote
   ```

   You can also run the files in `supabase/migrations` in order in the dashboard's SQL editor.

4. Turn off "Confirm email" in the project's email sign-in settings, so new accounts are signed in right away. Or run `npx supabase config push`, which applies `supabase/config.toml`. The app also works with confirmation on.

5. Start the app at http://localhost:5173:

   ```sh
   npm run dev
   ```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run all tests once |
| `npm run lint` | Lint the code |
| `npm run build` | Type-check and build into `dist` |

The tests use an in-memory fake of Supabase, so they need no project or keys. They do not cover the SQL in `supabase/migrations`.

## Deploying

`netlify.toml` holds the build settings for Netlify. Import the repository there and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables before the first deploy. They are read at build time, so redeploy after changing them.

## How it is organized

| Path | Contents |
|---|---|
| `src/lib/matcher.ts` | Pure functions that compare recipes with the pantry and rank them |
| `src/lib/ingredients.ts` | Reads, converts and formats amounts |
| `src/components` | `atoms`, `molecules` and `organisms` |
| `src/index.css` | The color theme |
| `src/test` | Test setup and the fake Supabase client |
| `supabase/migrations` | Tables, row level security and starter data |

Row level security limits every read and write to rows where `auth.uid() = user_id`.

## How matching works

Recipe ingredients are typed one per line, with an optional amount: `200 g flour`, `1/2 cup milk`, `2 eggs` or `salt`.

- Names ignore case, and singular and plural match: `egg` covers `eggs`.
- Amounts are compared after converting units, so `1 kg` covers `200 g`.
- An ingredient counts as covered if either side has no amount, or if the units can't be compared, such as cloves and grams.
- Tonight groups recipes by their saved servings. Changing the servings on a card updates its missing list but does not move it.

## Design choices

- **Amounts and scaling.** Recipe amounts are part of each line in `ingredients text[]`, so adding a recipe stays quick. The pantry has `amount` and `unit` columns.
- **Starter data.** New accounts get five recipes and four pantry items, so Tonight is useful from the start.
- **Deleting recipes.** Added so that starter recipes can be removed.
- **"A couple of ingredients short"** means one or two. Recipes missing more are counted but not listed.

## Known limits

- Recipes can't be edited, only added and deleted.
- Ranges (`2-3 eggs`) and descriptions (`2 large eggs`) are not understood, so they won't match `eggs`.
- Plurals use simple spelling rules, so unusual ones may not match.
- Amounts mentioned in a recipe's steps do not scale.
