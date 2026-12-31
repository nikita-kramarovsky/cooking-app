import type { ReactNode } from 'react'
import type { Recipe } from '../../lib/types'

type Props = {
  recipe: Recipe
  missing?: string[]
  /** Shown below the steps, e.g. a delete button. */
  actions?: ReactNode
}

export function RecipeCard({ recipe, missing = [], actions }: Props) {
  return (
    <li className="rounded border border-line bg-surface">
      <details>
        <summary className="cursor-pointer px-4 py-3 font-medium">
          {recipe.name}
          <span className="ml-2 text-sm font-normal text-muted">
            Serves {recipe.servings}
          </span>
          {missing.length > 0 && (
            <span className="mt-1 block text-sm font-normal text-warning">
              Missing {missing.join(', ')}
            </span>
          )}
        </summary>
        <div className="space-y-3 px-4 pb-4">
          <ul className="list-disc pl-5">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
          {recipe.steps && <p className="whitespace-pre-wrap">{recipe.steps}</p>}
          {actions}
        </div>
      </details>
    </li>
  )
}
