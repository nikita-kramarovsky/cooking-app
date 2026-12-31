import { describe, expect, it } from 'vitest'
import { matchRecipes } from './matcher'

const recipe = (name: string, ingredients: string[]) => ({ name, ingredients })

describe('matchRecipes', () => {
  it('marks a recipe makeable when nothing is missing', () => {
    const [match] = matchRecipes([recipe('Toast', ['bread', 'butter'])], ['bread', 'butter', 'jam'])
    expect(match.makeable).toBe(true)
    expect(match.missing).toEqual([])
  })

  it('lists the missing ingredients', () => {
    const [match] = matchRecipes([recipe('Omelette', ['eggs', 'butter', 'chives'])], ['eggs'])
    expect(match.makeable).toBe(false)
    expect(match.missing).toEqual(['butter', 'chives'])
  })

  it('ignores case and surrounding whitespace', () => {
    const [match] = matchRecipes([recipe('Toast', ['Bread ', 'BUTTER'])], ['bread', ' Butter'])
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
    expect(matchRecipes(recipes, ['eggs']).map((m) => m.recipe.name)).toEqual([
      'Boiled eggs',
      'Fried eggs',
      'Custard',
      'Pancakes',
      'Apple pie',
    ])
  })

  it('counts a repeated ingredient once and skips blanks', () => {
    const [match] = matchRecipes([recipe('Cake', ['Sugar', 'sugar', ' '])], [])
    expect(match.missing).toEqual(['sugar'])
  })

  it('does not reorder the input', () => {
    const recipes = [recipe('B', ['x']), recipe('A', [])]
    matchRecipes(recipes, [])
    expect(recipes.map((r) => r.name)).toEqual(['B', 'A'])
  })
})
