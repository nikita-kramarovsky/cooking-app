# Cooking App — conventions

Stack: Vite + React + TypeScript, Tailwind, `@supabase/supabase-js`. Static SPA, no backend server.

Rules:
- Components live in atomic folders under `src/components`:
  - `atoms/`: single styled elements (`Button`, `Loading`, `Message`).
  - `molecules/`: small pieces that make up one unit (`Field`, `RecipeCard`, `ScreenHeader`, `ServingsStepper`).
  - `organisms/`: full screens and forms that load or save data (`Pantry`, `Tonight`).
  - Import only from the same level or lower, never higher.
- The matcher is a **pure function** in `src/lib/matcher.ts`. Keep it pure and testable.
- Recipe amounts live in the ingredient line (`200 g flour`), read by `src/lib/ingredients.ts`. Pantry amounts have their own columns. No amount means "enough".
- Supabase client in `src/lib/supabase.ts`, reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from env.
- No extra state libraries (no Redux, no React Query). React state + Supabase.
- Keep it simple. This is a small, focused build.
