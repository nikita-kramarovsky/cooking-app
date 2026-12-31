import type { Recipe } from '../lib/types'

export function RecipeDetails({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <ul className="list-disc pl-5">
        {recipe.ingredients.map((ingredient) => (
          <li key={ingredient}>{ingredient}</li>
        ))}
      </ul>
      {recipe.steps && <p className="whitespace-pre-wrap">{recipe.steps}</p>}
    </>
  )
}
