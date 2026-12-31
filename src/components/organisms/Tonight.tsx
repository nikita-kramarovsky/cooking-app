import { useEffect, useState } from 'react'
import type { Ingredient } from '../../lib/ingredients'
import { matchRecipes, type RecipeMatch } from '../../lib/matcher'
import { supabase } from '../../lib/supabase'
import type { Recipe } from '../../lib/types'
import { Loading } from '../atoms/Loading'
import { Message } from '../atoms/Message'
import { RecipeCard } from '../molecules/RecipeCard'
import { ScreenHeader } from '../molecules/ScreenHeader'

const MAX_MISSING = 2

export function Tonight() {
  // null until the first load finishes.
  const [matches, setMatches] = useState<RecipeMatch<Recipe>[] | null>(null)
  const [pantry, setPantry] = useState<Ingredient[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const [recipes, pantry] = await Promise.all([
        supabase.from('recipes').select('id, name, servings, ingredients, steps'),
        supabase.from('pantry_items').select('name, amount, unit'),
      ])
      if (recipes.error || pantry.error) {
        setError((recipes.error ?? pantry.error)!.message)
        return
      }
      setPantry(pantry.data)
      setMatches(matchRecipes<Recipe>(recipes.data, pantry.data))
    }
    load()
  }, [])

  return (
    <section>
      <ScreenHeader title="Tonight" />
      <div className="mt-4">
        {error && <Message tone="error">{error}</Message>}
        {!matches && !error && <Loading />}
        {matches?.length === 0 && (
          <Message>Add some recipes to see what you can cook.</Message>
        )}
        {matches && matches.length > 0 && <Matches matches={matches} pantry={pantry} />}
      </div>
    </section>
  )
}

type MatchesProps = { matches: RecipeMatch<Recipe>[]; pantry: Ingredient[] }

function Matches({ matches, pantry }: MatchesProps) {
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
        pantry={pantry}
      />
      <MatchGroup
        title="Almost there"
        emptyText="No recipes are one or two ingredients short."
        matches={almost}
        pantry={pantry}
      />
      {hiddenCount > 0 && (
        <Message className="text-sm">
          {hiddenCount} more {hiddenCount === 1 ? 'recipe is' : 'recipes are'} missing three
          or more ingredients.
        </Message>
      )}
    </div>
  )
}

type MatchGroupProps = {
  title: string
  emptyText: string
  matches: RecipeMatch<Recipe>[]
  pantry: Ingredient[]
}

function MatchGroup({ title, emptyText, matches, pantry }: MatchGroupProps) {
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      {matches.length === 0 && <Message className="mt-2">{emptyText}</Message>}
      <ul className="mt-3 space-y-3">
        {matches.map(({ recipe }) => (
          <RecipeCard key={recipe.id} recipe={recipe} pantry={pantry} />
        ))}
      </ul>
    </section>
  )
}
