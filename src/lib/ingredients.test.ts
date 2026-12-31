import { describe, expect, it } from 'vitest'
import { convert, formatAmount, parseAmount, parseIngredient } from './ingredients'

describe('parseIngredient', () => {
  it.each([
    ['2 eggs', 2, '', 'eggs'],
    ['200 g flour', 200, 'g', 'flour'],
    ['200g Flour', 200, 'g', 'flour'],
    ['1.5 kg potatoes', 1.5, 'kg', 'potatoes'],
    ['1/2 cup milk', 0.5, 'cup', 'milk'],
    ['1 1/2 cups of milk', 1.5, 'cup', 'milk'],
    ['1½ cups milk', 1.5, 'cup', 'milk'],
    ['2 tablespoons olive oil', 2, 'tbsp', 'olive oil'],
    ['4 cloves garlic', 4, 'clove', 'garlic'],
    ['4 cloves', 4, '', 'cloves'],
    ['2 lemons', 2, '', 'lemons'],
  ])('reads "%s"', (line, amount, unit, name) => {
    expect(parseIngredient(line)).toEqual({ amount, unit, name })
  })

  it.each(['salt', '00 flour', '1/0 eggs', '2-3 eggs', '500 g', '12', ''])(
    'keeps "%s" as a name with no amount',
    (line) => {
      expect(parseIngredient(line)).toEqual({ name: line, amount: null, unit: '' })
    },
  )
})

describe('parseAmount', () => {
  it('reads an amount on its own', () => {
    expect(parseAmount('500 g')).toEqual({ amount: 500, unit: 'g' })
    expect(parseAmount(' 6 ')).toEqual({ amount: 6, unit: '' })
    expect(parseAmount('2 cloves')).toEqual({ amount: 2, unit: 'clove' })
  })

  it.each(['', 'lots', '0', '-1', '500 grapes'])('rejects "%s"', (text) => {
    expect(parseAmount(text)).toBeNull()
  })
})

describe('convert', () => {
  it('converts within mass and within volume', () => {
    expect(convert(1.5, 'kg', 'g')).toBe(1500)
    expect(convert(4, 'tbsp', 'ml')).toBe(60)
  })

  it('refuses units that cannot be compared', () => {
    expect(convert(1, 'cup', 'g')).toBeNull()
    expect(convert(1, 'clove', 'g')).toBeNull()
    expect(convert(1, '', 'g')).toBeNull()
  })
})

describe('formatAmount', () => {
  it.each([
    [2, '', '2'],
    [0.5, '', '½'],
    [1.5, 'cup', '1½ cups'],
    [1, 'clove', '1 clove'],
    [2 / 3, 'cup', '⅔ cup'],
    [66.67, 'g', '67 g'],
    [0.25, 'kg', '0.25 kg'],
    [1.2, 'tbsp', '1.2 tbsp'],
  ])('writes %d %s as "%s"', (amount, unit, text) => {
    expect(formatAmount(amount, unit)).toBe(text)
  })
})
