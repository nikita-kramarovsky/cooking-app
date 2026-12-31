export type RecipeMatch<T> = {
  recipe: T
  missing: string[]
  makeable: boolean
}

export function normalize(name: string): string {
  return name.trim().toLowerCase()
}

/**
 * Key for comparing names, so that "egg" and "eggs" match. Only the ending
 * changes. Keys can be odd-looking ("cooky"), so never store or display them.
 */
export function matchKey(name: string): string {
  return normalize(name)
    .replace(/\b(lea|loa|hal)ves$/, '$1f') // bay leaves -> bay leaf
    .replace(/(o|ch|sh|ss|x|z)es$/, '$1') // tomatoes -> tomato
    .replace(/([^sui])s$/, '$1') // eggs -> egg, but not hummus or swiss
    .replace(/ies?$/, 'y') // berries -> berry; cookie and cookies -> cooky
}

/**
 * Ranks recipes against the pantry: makeable first, then fewest missing
 * ingredients, then name. Returns every recipe; callers decide what to hide.
 */
export function matchRecipes<T extends { name: string; ingredients: string[] }>(
  recipes: T[],
  pantry: string[],
): RecipeMatch<T>[] {
  const onHand = new Set(pantry.map(matchKey))

  return recipes
    .map((recipe) => {
      const missingByKey = new Map<string, string>()
      for (const ingredient of recipe.ingredients) {
        const key = matchKey(ingredient)
        if (key && !onHand.has(key) && !missingByKey.has(key)) {
          missingByKey.set(key, normalize(ingredient))
        }
      }
      const missing = [...missingByKey.values()]
      return { recipe, missing, makeable: missing.length === 0 }
    })
    .sort(
      // Makeable means zero missing, so sorting by count puts those first.
      (a, b) =>
        a.missing.length - b.missing.length ||
        a.recipe.name.localeCompare(b.recipe.name),
    )
}
