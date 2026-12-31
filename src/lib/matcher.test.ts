import { describe, expect, it } from 'vitest'
import { parseIngredient } from './ingredients'
import { findMissing, matchKey, matchRecipes } from './matcher'

const recipe = (name: string, ingredients: string[]) => ({ name, ingredients })
const rank = (recipes: ReturnType<typeof recipe>[], pantry: string[]) =>
  matchRecipes(recipes, pantry.map(parseIngredient))

describe('matchRecipes', () => {
  it('marks a recipe makeable when nothing is missing', () => {
    const [match] = rank([recipe('Toast', ['bread', 'butter'])], ['bread', 'butter', 'jam'])
    expect(match.makeable).toBe(true)
    expect(match.missing).toEqual([])
  })

  it('lists the missing ingredients', () => {
    const [match] = rank([recipe('Omelette', ['eggs', 'butter', 'chives'])], ['eggs'])
    expect(match.makeable).toBe(false)
    expect(match.missing).toEqual(['butter', 'chives'])
  })

  it('ignores case and surrounding whitespace', () => {
    const [match] = rank([recipe('Toast', ['Bread ', 'BUTTER'])], ['bread', ' Butter'])
    expect(match.makeable).toBe(true)
  })

  it('ranks makeable first, then fewest missing, then name', () => {
    const recipes = [
      recipe('Apple pie', ['apples', 'flour', 'butter']),
      recipe('Pancakes', ['eggs', 'flour']),
      recipe('Custard', ['eggs', 'milk']),
      recipe('Fried eggs', ['eggs']),
      recipe('Boiled eggs', ['eggs']),
    ]
    expect(rank(recipes, ['eggs']).map((m) => m.recipe.name)).toEqual([
      'Boiled eggs',
      'Fried eggs',
      'Custard',
      'Pancakes',
      'Apple pie',
    ])
  })

  it('counts a repeated ingredient once and skips blanks', () => {
    const [match] = rank([recipe('Cake', ['Sugar', 'sugar', ' '])], [])
    expect(match.missing).toEqual(['sugar'])
  })

  it('does not reorder the input', () => {
    const recipes = [recipe('B', ['x']), recipe('A', [])]
    rank(recipes, [])
    expect(recipes.map((r) => r.name)).toEqual(['B', 'A'])
  })
})

describe('singular and plural names', () => {
  it.each([
    ['egg', 'eggs'],
    ['tomato', 'tomatoes'],
    ['avocado', 'avocados'],
    ['radish', 'radishes'],
    ['peach', 'peaches'],
    ['berry', 'berries'],
    ['cookie', 'cookies'],
    ['olive', 'olives'],
    ['cheese', 'cheeses'],
    ['bay leaf', 'bay leaves'],
    ['Red Onion', 'red onions '],
  ])('treats %s and %s as the same', (singular, plural) => {
    expect(matchKey(plural)).toBe(matchKey(singular))
  })

  it.each(['hummus', 'asparagus', 'couscous', 'swiss', 'bass'])('leaves %s alone', (name) => {
    expect(matchKey(name)).toBe(name)
  })

  it('does not match different ingredients', () => {
    expect(matchKey('olive oil')).not.toBe(matchKey('olives'))
    expect(matchKey('eggplant')).not.toBe(matchKey('eggs'))
  })

  it('matches in both directions', () => {
    const recipes = [recipe('Salad', ['tomatoes', 'onion'])]
    expect(rank(recipes, ['tomato', 'onions'])[0].makeable).toBe(true)
  })

  it('shows missing names as written, counting singular and plural once', () => {
    const [match] = rank([recipe('Salsa', ['Tomatoes', 'tomato', 'limes'])], [])
    expect(match.missing).toEqual(['tomatoes', 'limes'])
  })
})

describe('amounts', () => {
  const missing = (needed: string[], pantry: string[], scale?: number) =>
    findMissing(needed, pantry.map(parseIngredient), scale)

  it('has enough when the pantry covers the amount', () => {
    expect(missing(['4 eggs', '200 g flour'], ['4 eggs', '1 kg flour'])).toEqual([])
  })

  it('says how much more is needed', () => {
    expect(missing(['4 eggs', '500 g flour'], ['1 egg', '0.2 kg flour'])).toEqual([
      'eggs (3 more)',
      'flour (300 g more)',
    ])
  })

  it('gives the full amount when there is none', () => {
    expect(missing(['200 g flour', 'salt'], [])).toEqual(['flour (200 g)', 'salt'])
  })

  it('assumes enough when an amount is unknown or the units differ', () => {
    expect(missing(['4 eggs'], ['eggs'])).toEqual([])
    expect(missing(['eggs'], ['1 egg'])).toEqual([])
    expect(missing(['4 cloves garlic'], ['50 g garlic'])).toEqual([])
  })

  it('scales what is needed', () => {
    expect(missing(['4 eggs'], ['6 eggs'], 1.5)).toEqual([])
    expect(missing(['4 eggs'], ['6 eggs'], 2)).toEqual(['eggs (2 more)'])
  })

  it('adds up an ingredient listed twice', () => {
    expect(missing(['100 g butter', '50 g butter'], ['120 g butter'])).toEqual([
      'butter (30 g more)',
    ])
  })

  it('ranks a recipe that is short of an ingredient below a makeable one', () => {
    const recipes = [recipe('Big omelette', ['8 eggs']), recipe('Omelette', ['3 eggs'])]
    expect(rank(recipes, ['6 eggs']).map((m) => [m.recipe.name, m.makeable])).toEqual([
      ['Omelette', true],
      ['Big omelette', false],
    ])
  })
})
