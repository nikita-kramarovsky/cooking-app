import { convert, formatAmount, normalize, parseIngredient, type Ingredient } from './ingredients'

export type RecipeMatch<T> = {
  recipe: T
  missing: string[]
  makeable: boolean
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
 * What the pantry lacks for these ingredient lines, such as "flour (200 g)" or
 * "eggs (2 more)". An ingredient counts as covered when either side has no
 * amount, or when the units can't be compared.
 */
export function findMissing(lines: string[], pantry: Ingredient[], scale = 1): string[] {
  const onHand = new Map(pantry.map((item) => [matchKey(item.name), item]))
  const missing: string[] = []

  for (const [key, { name, amount, unit }] of combine(lines)) {
    const needed = amount === null ? null : amount * scale
    const have = onHand.get(key)
    if (!have) {
      missing.push(needed === null ? name : `${name} (${formatAmount(needed, unit)})`)
      continue
    }
    if (needed === null || have.amount === null) continue
    const available = convert(have.amount, have.unit, unit)
    // The margin absorbs rounding from scaling and unit conversion.
    if (available !== null && needed - available > needed * 0.001) {
      missing.push(`${name} (${formatAmount(needed - available, unit)} more)`)
    }
  }
  return missing
}

/** Merges repeated ingredients, adding their amounts where the units allow. */
function combine(lines: string[]): Map<string, Ingredient> {
  const combined = new Map<string, Ingredient>()
  for (const line of lines) {
    const next = parseIngredient(line)
    const key = matchKey(next.name)
    if (!key) continue
    const earlier = combined.get(key)
    if (!earlier || earlier.amount === null) {
      combined.set(key, earlier && next.amount === null ? earlier : next)
    } else if (next.amount !== null) {
      const extra = convert(next.amount, next.unit, earlier.unit) ?? 0
      combined.set(key, { ...earlier, amount: earlier.amount + extra })
    }
  }
  return combined
}

/**
 * Ranks recipes against the pantry: makeable first, then fewest missing
 * ingredients, then name. Returns every recipe; callers decide what to hide.
 */
export function matchRecipes<T extends { name: string; ingredients: string[] }>(
  recipes: T[],
  pantry: Ingredient[],
): RecipeMatch<T>[] {
  return recipes
    .map((recipe) => {
      const missing = findMissing(recipe.ingredients, pantry)
      return { recipe, missing, makeable: missing.length === 0 }
    })
    .sort(
      // Makeable means zero missing, so sorting by count puts those first.
      (a, b) =>
        a.missing.length - b.missing.length ||
        a.recipe.name.localeCompare(b.recipe.name),
    )
}
