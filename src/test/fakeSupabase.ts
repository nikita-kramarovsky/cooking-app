import { vi } from 'vitest'

type Row = { id: string; name: string } & Record<string, unknown>

/** Rows in the fake database. Fill before rendering, inspect afterwards. */
export const tables: Record<'recipes' | 'pantry_items', Row[]> = {
  recipes: [],
  pantry_items: [],
}

let failure: string | null = null
let nextId = 1

/** Makes every database call from now on fail with this message. */
export function failWith(message: string) {
  failure = message
}

export function resetFake() {
  tables.recipes = []
  tables.pantry_items = []
  failure = null
  supabase.auth.signInWithPassword.mockReset()
  supabase.auth.signUp.mockReset()
}

async function respond<T>(run: () => T) {
  if (failure) return { data: null, error: { message: failure } }
  return { data: run(), error: null }
}

/** Covers only the calls the app makes. */
export const supabase = {
  from: (table: keyof typeof tables) => ({
    select: () => {
      const rows = respond(() => [...tables[table]])
      return Object.assign(rows, { order: () => rows })
    },
    insert: (values: Omit<Row, 'id'>) => ({
      select: () => ({
        single: () =>
          respond(() => {
            const row = { ...values, id: `new-${nextId++}` } as Row
            tables[table].push(row)
            return row
          }),
      }),
    }),
    update: (values: Partial<Row>) => ({
      eq: (_column: 'id', id: string) =>
        respond(() => {
          tables[table] = tables[table].map((row) =>
            row.id === id ? { ...row, ...values } : row,
          )
        }),
    }),
    delete: () => ({
      eq: (_column: 'id', id: string) =>
        respond(() => {
          tables[table] = tables[table].filter((row) => row.id !== id)
        }),
    }),
  }),
  auth: {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
  },
}
