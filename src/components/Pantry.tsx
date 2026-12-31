import { useEffect, useState, type SubmitEvent } from 'react'
import { matchKey, normalize } from '../lib/matcher'
import { supabase } from '../lib/supabase'

type PantryItem = { id: string; name: string }

export function Pantry() {
  // null until the first load finishes.
  const [items, setItems] = useState<PantryItem[] | null>(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('pantry_items')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setItems(data)
      })
  }, [])

  async function handleAdd(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const newName = normalize(name)
    if (!newName || !items) return
    const existing = items.find((item) => matchKey(item.name) === matchKey(newName))
    if (existing) {
      setError(`"${existing.name}" is already in your pantry.`)
      return
    }

    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('pantry_items')
      .insert({ name: newName })
      .select('id, name')
      .single()
    setBusy(false)

    if (error) {
      setError(error.message)
      return
    }
    setItems((current) =>
      [...(current ?? []), data].sort((a, b) => a.name.localeCompare(b.name)),
    )
    setName('')
  }

  async function handleRemove(item: PantryItem) {
    setError('')
    const { error } = await supabase.from('pantry_items').delete().eq('id', item.id)
    if (error) {
      setError(error.message)
      return
    }
    setItems((current) => current?.filter(({ id }) => id !== item.id) ?? null)
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Pantry</h2>
      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          aria-label="Ingredient"
          placeholder="Add an ingredient, e.g. eggs"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded border border-stone-300 bg-white px-3 py-2"
        />
        <button
          type="submit"
          disabled={busy || !items || !name.trim()}
          className="rounded bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          Add
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {!items && !error && <p className="mt-4 text-stone-600">Loading…</p>}
      {items?.length === 0 && (
        <p className="mt-4 text-stone-600">Nothing here yet. Add what you have on hand.</p>
      )}
      <ul className="mt-4 flex flex-wrap gap-2">
        {items?.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-1"
          >
            {item.name}
            <button
              type="button"
              aria-label={`Remove ${item.name}`}
              onClick={() => handleRemove(item)}
              className="text-stone-500 hover:text-red-700"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
