export type RecipeMatch<T> = {
  recipe: T
  missing: string[]
  makeable: boolean
}

export function normalize(name: string): string {
  return name.trim().toLowerCase()
}

/**
 * Ranks recipes against the pantry: makeable first, then fewest missing
 * ingredients, then name. Returns every recipe; callers decide what to hide.
 */
export function matchRecipes<T extends { name: string; ingredients: string[] }>(
  recipes: T[],
  pantry: string[],
): RecipeMatch<T>[] {
  const onHand = new Set(pantry.map(normalize))

  return recipes
    .map((recipe) => {
      const needed = new Set(recipe.ingredients.map(normalize).filter(Boolean))
      const missing = [...needed].filter((name) => !onHand.has(name))
      return { recipe, missing, makeable: missing.length === 0 }
    })
    .sort(
      // Makeable means zero missing, so sorting by count puts those first.
      (a, b) =>
        a.missing.length - b.missing.length ||
        a.recipe.name.localeCompare(b.recipe.name),
    )
}
