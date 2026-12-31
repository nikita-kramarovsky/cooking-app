import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Recipe } from '../../lib/types'
import { Button } from '../atoms/Button'
import { Loading } from '../atoms/Loading'
import { Message } from '../atoms/Message'
import { RecipeCard } from '../molecules/RecipeCard'
import { ScreenHeader } from '../molecules/ScreenHeader'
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
      <ScreenHeader
        title="Recipes"
        action={
          !adding && (
            <Button disabled={!recipes} onClick={() => setAdding(true)}>
              Add recipe
            </Button>
          )
        }
      />
      {adding && <RecipeForm onAdded={handleAdded} onCancel={() => setAdding(false)} />}
      {error && <Message tone="error" className="mt-2">{error}</Message>}
      {!recipes && !error && <Loading className="mt-4" />}
      {recipes?.length === 0 && !adding && (
        <Message className="mt-4">No recipes yet.</Message>
      )}
      <ul className="mt-4 space-y-3">
        {recipes?.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            actions={
              <Button
                variant="danger"
                aria-label={`Delete ${recipe.name}`}
                onClick={() => handleDelete(recipe)}
                className="text-sm"
              >
                Delete
              </Button>
            }
          />
        ))}
      </ul>
    </section>
  )
}
