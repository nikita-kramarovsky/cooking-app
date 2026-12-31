import { useEffect, useState } from 'react'
import { matchRecipes, type RecipeMatch } from '../lib/matcher'
import { supabase } from '../lib/supabase'
import type { Recipe } from '../lib/types'
import { RecipeDetails } from './RecipeDetails'

const MAX_MISSING = 2

export function Tonight() {
  // null until the first load finishes.
  const [matches, setMatches] = useState<RecipeMatch<Recipe>[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const [recipes, pantry] = await Promise.all([
        supabase.from('recipes').select('id, name, servings, ingredients, steps'),
        supabase.from('pantry_items').select('name'),
      ])
      if (recipes.error || pantry.error) {
        setError((recipes.error ?? pantry.error)!.message)
        return
      }
      setMatches(matchRecipes<Recipe>(recipes.data, pantry.data.map((item) => item.name)))
    }
    load()
  }, [])

  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>
  if (!matches) return <p className="text-stone-600">Loading…</p>
  if (matches.length === 0) {
    return <p className="text-stone-600">Add some recipes to see what you can cook.</p>
  }

  const ready = matches.filter((match) => match.makeable)
  const almost = matches.filter(
    (match) => !match.makeable && match.missing.length <= MAX_MISSING,
  )
  const hiddenCount = matches.length - ready.length - almost.length

  return (
    <div className="space-y-8">
      <MatchGroup
        title="Ready to cook"
        emptyText="Nothing yet. Add what you have to your pantry."
        matches={ready}
      />
      <MatchGroup
        title="Almost there"
        emptyText="No recipes are one or two ingredients short."
        matches={almost}
      />
      {hiddenCount > 0 && (
        <p className="text-sm text-stone-600">
          {hiddenCount} more {hiddenCount === 1 ? 'recipe is' : 'recipes are'} missing three
          or more ingredients.
        </p>
      )}
    </div>
  )
}

type MatchGroupProps = {
  title: string
  emptyText: string
  matches: RecipeMatch<Recipe>[]
}

function MatchGroup({ title, emptyText, matches }: MatchGroupProps) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      {matches.length === 0 && <p className="mt-2 text-stone-600">{emptyText}</p>}
      <ul className="mt-3 space-y-3">
        {matches.map(({ recipe, missing }) => (
          <li key={recipe.id} className="rounded border border-stone-200 bg-white">
            <details>
              <summary className="cursor-pointer px-4 py-3 font-medium">
                {recipe.name}
                <span className="ml-2 text-sm font-normal text-stone-600">
                  Serves {recipe.servings}
                </span>
                {missing.length > 0 && (
                  <span className="mt-1 block text-sm font-normal text-amber-800">
                    Missing {missing.join(', ')}
                  </span>
                )}
              </summary>
              <div className="space-y-3 px-4 pb-4">
                <RecipeDetails recipe={recipe} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
