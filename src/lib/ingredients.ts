export type Ingredient = {
  name: string
  /** null when no amount was given. */
  amount: number | null
  /** '' for plain counts, as in "2 eggs". */
  unit: string
}

type Unit = {
  aliases: string[]
  plural?: string
  /** Size in grams or millilitres, for units that can be converted. */
  size?: [kind: 'mass' | 'volume', amount: number]
  metric?: boolean
}

const UNITS: Record<string, Unit> = {
  g: { aliases: ['gram', 'grams'], size: ['mass', 1], metric: true },
  kg: { aliases: ['kilogram', 'kilograms'], size: ['mass', 1000], metric: true },
  oz: { aliases: ['ounce', 'ounces'], size: ['mass', 28.35] },
  lb: { aliases: ['lbs', 'pound', 'pounds'], size: ['mass', 453.6] },
  ml: { aliases: ['millilitre', 'millilitres', 'milliliter', 'milliliters'], size: ['volume', 1], metric: true },
  l: { aliases: ['litre', 'litres', 'liter', 'liters'], size: ['volume', 1000], metric: true },
  tsp: { aliases: ['teaspoon', 'teaspoons'], size: ['volume', 5] },
  tbsp: { aliases: ['tablespoon', 'tablespoons'], size: ['volume', 15] },
  cup: { aliases: ['cups'], plural: 'cups', size: ['volume', 240] },
  clove: { aliases: ['cloves'], plural: 'cloves' },
  slice: { aliases: ['slices'], plural: 'slices' },
  can: { aliases: ['cans'], plural: 'cans' },
  pinch: { aliases: ['pinches'], plural: 'pinches' },
  bunch: { aliases: ['bunches'], plural: 'bunches' },
}

const unitByWord = new Map(
  Object.entries(UNITS).flatMap(([unit, { aliases }]) =>
    [unit, ...aliases].map((word) => [word, unit] as const),
  ),
)

const FRACTIONS = [
  ['¼', 1, 4],
  ['⅓', 1, 3],
  ['½', 1, 2],
  ['⅔', 2, 3],
  ['¾', 3, 4],
] as const

export function normalize(name: string): string {
  return name.trim().toLowerCase()
}

/** Splits "1 1/2 cups milk" into 1.5, "cup" and "milk". null if there is no amount. */
function splitAmount(text: string) {
  let clean = normalize(text)
  for (const [symbol, top, bottom] of FRACTIONS) {
    clean = clean.replace(symbol, ` ${top}/${bottom}`).trim()
  }

  const match = clean.match(
    /^(?:(?:(\d+)\s+)?(\d+)\/(\d+)|(\d*\.?\d+))(?=[\sa-z]|$)/,
  )
  if (!match) return null
  const [matched, whole = '0', top, bottom, decimal] = match
  const amount = decimal ? Number(decimal) : Number(whole) + Number(top) / Number(bottom)
  if (!(amount > 0 && Number.isFinite(amount))) return null

  const rest = clean.slice(matched.length).trim()
  const word = rest.split(/\s/)[0]
  const unit = unitByWord.get(word) ?? ''
  return {
    amount,
    unit,
    word,
    name: (unit ? rest.slice(word.length) : rest).trim().replace(/^of\s+/, ''),
  }
}

/** Reads a line such as "200 g flour", "2 eggs" or just "salt". */
export function parseIngredient(line: string): Ingredient {
  const parts = splitAmount(line)
  if (parts?.name) {
    return { name: parts.name, amount: parts.amount, unit: parts.unit }
  }
  // "2 cloves" is the spice, not two cloves of nothing.
  if (parts?.unit && !UNITS[parts.unit].size) {
    return { name: parts.word, amount: parts.amount, unit: '' }
  }
  return { name: normalize(line), amount: null, unit: '' }
}

/** Reads an amount on its own, such as "500 g" or "6". null if it isn't one. */
export function parseAmount(text: string): { amount: number; unit: string } | null {
  const parts = splitAmount(text)
  return parts && !parts.name ? { amount: parts.amount, unit: parts.unit } : null
}

/** null when the units can't be compared, such as cloves and grams. */
export function convert(amount: number, from: string, to: string): number | null {
  if (from === to) return amount
  const a = UNITS[from]?.size
  const b = UNITS[to]?.size
  return a && b && a[0] === b[0] ? (amount * a[1]) / b[1] : null
}

export function formatAmount(amount: number, unit: string): string {
  const { metric, plural } = UNITS[unit] ?? {}
  const label = plural && amount > 1 ? plural : unit
  return `${formatNumber(amount, metric)} ${label}`.trim()
}

function formatNumber(amount: number, metric = false): string {
  if (metric && amount >= 10) return String(Math.round(amount))
  if (!metric) {
    const whole = Math.floor(amount)
    for (const [symbol, top, bottom] of FRACTIONS) {
      if (Math.abs(amount - whole - top / bottom) < 0.01) return `${whole || ''}${symbol}`
    }
  }
  return String(Number(amount.toFixed(2)))
}
