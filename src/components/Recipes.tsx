import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Recipe } from '../lib/types'
import { Button } from './Button'
import { RecipeDetails } from './RecipeDetails'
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

  async function handleDelete(recipe: Recipe) {
    if (!window.confirm(`Delete "${recipe.name}"?`)) return
    setError('')
    const { error } = await supabase.from('recipes').delete().eq('id', recipe.id)
    if (error) {
      setError(error.message)
      return
    }
    setRecipes((current) => current?.filter(({ id }) => id !== recipe.id) ?? null)
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recipes</h2>
        {recipes && !adding && <Button onClick={() => setAdding(true)}>Add recipe</Button>}
      </div>
      {adding && <RecipeForm onAdded={handleAdded} onCancel={() => setAdding(false)} />}
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      {!recipes && !error && <p className="mt-4 text-muted">Loading…</p>}
      {recipes?.length === 0 && !adding && (
        <p className="mt-4 text-muted">No recipes yet.</p>
      )}
      <ul className="mt-4 space-y-3">
        {recipes?.map((recipe) => (
          <li key={recipe.id} className="rounded border border-line bg-surface">
            <details>
              <summary className="cursor-pointer px-4 py-3 font-medium">
                {recipe.name}
                <span className="ml-2 text-sm font-normal text-muted">
                  Serves {recipe.servings}
                </span>
              </summary>
              <div className="space-y-3 px-4 pb-4">
                <RecipeDetails recipe={recipe} />
                <Button
                  variant="danger"
                  aria-label={`Delete ${recipe.name}`}
                  onClick={() => handleDelete(recipe)}
                  className="text-sm"
                >
                  Delete
                </Button>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
