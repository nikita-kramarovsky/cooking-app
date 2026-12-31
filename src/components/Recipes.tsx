import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Recipe } from '../lib/types'
import { RecipeForm } from './RecipeForm'

export function Recipes() {
  // null until the first load finishes.
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('recipes')
      .select('id, name, servings, ingredients, steps')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setRecipes(data)
      })
  }, [])

  function handleAdded(recipe: Recipe) {
    setRecipes((current) =>
      [...(current ?? []), recipe].sort((a, b) => a.name.localeCompare(b.name)),
    )
    setAdding(false)
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recipes</h2>
        {recipes && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800"
          >
            Add recipe
          </button>
        )}
      </div>
      {adding && <RecipeForm onAdded={handleAdded} onCancel={() => setAdding(false)} />}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {!recipes && !error && <p className="mt-4 text-stone-600">Loading…</p>}
      {recipes?.length === 0 && !adding && (
        <p className="mt-4 text-stone-600">No recipes yet.</p>
      )}
      <ul className="mt-4 space-y-3">
        {recipes?.map((recipe) => (
          <li key={recipe.id} className="rounded border border-stone-200 bg-white">
            <details>
              <summary className="cursor-pointer px-4 py-3 font-medium">
                {recipe.name}
                <span className="ml-2 text-sm font-normal text-stone-600">
                  Serves {recipe.servings}
                </span>
              </summary>
              <div className="space-y-3 px-4 pb-4">
                <ul className="list-disc pl-5">
                  {recipe.ingredients.map((ingredient) => (
                    <li key={ingredient}>{ingredient}</li>
                  ))}
                </ul>
                {recipe.steps && <p className="whitespace-pre-wrap">{recipe.steps}</p>}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
