import { useState, type ReactNode } from 'react'
import { formatAmount, parseIngredient, type Ingredient } from '../../lib/ingredients'
import { findMissing } from '../../lib/matcher'
import type { Recipe } from '../../lib/types'
import { ServingsStepper } from './ServingsStepper'

type Props = {
  recipe: Recipe
  /** When given, the card lists what is missing for the chosen servings. */
  pantry?: Ingredient[]
  /** Shown below the steps, e.g. a delete button. */
  actions?: ReactNode
}

export function RecipeCard({ recipe, pantry, actions }: Props) {
  // Only changes what is shown. The saved recipe keeps its own servings.
  const [servings, setServings] = useState(recipe.servings)
  const scale = servings / recipe.servings
  const missing = pantry ? findMissing(recipe.ingredients, pantry, scale) : []

  return (
    <li className="rounded border border-line bg-surface">
      <details>
        <summary className="cursor-pointer px-4 py-3 font-medium">
          {recipe.name}
          <span className="ml-2 text-sm font-normal text-muted">Serves {servings}</span>
          {missing.length > 0 && (
            <span className="mt-1 block text-sm font-normal text-warning">
              Missing {missing.join(', ')}
            </span>
          )}
        </summary>
        <div className="space-y-3 px-4 pb-4">
          <ServingsStepper servings={servings} onChange={setServings} />
          <ul className="list-disc pl-5">
            {recipe.ingredients.map((line) => {
              const { name, amount, unit } = parseIngredient(line)
              return (
                <li key={line}>
                  {amount !== null && `${formatAmount(amount * scale, unit)} `}
                  {name}
                </li>
              )
            })}
          </ul>
          {recipe.steps && <p className="whitespace-pre-wrap">{recipe.steps}</p>}
          {actions}
        </div>
      </details>
    </li>
  )
}
