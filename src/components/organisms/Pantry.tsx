import { useEffect, useState, type SubmitEvent } from 'react'
import { normalize } from '../../lib/ingredients'
import { matchKey } from '../../lib/matcher'
import { supabase } from '../../lib/supabase'
import { Button } from '../atoms/Button'
import { Loading } from '../atoms/Loading'
import { Message } from '../atoms/Message'
import { ScreenHeader } from '../molecules/ScreenHeader'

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
      <ScreenHeader title="Pantry" />
      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          aria-label="Ingredient"
          name="ingredient"
          autoComplete="off"
          autoCapitalize="none"
          placeholder="Add an ingredient, e.g. eggs"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded border border-line-strong bg-surface px-3 py-2"
        />
        <Button type="submit" disabled={busy || !items || !name.trim()}>
          Add
        </Button>
      </form>
      {error && <Message tone="error" className="mt-2">{error}</Message>}
      {!items && !error && <Loading className="mt-4" />}
      {items?.length === 0 && (
        <Message className="mt-4">Nothing here yet. Add what you have on hand.</Message>
      )}
      <ul className="mt-4 flex flex-wrap gap-2">
        {items?.map((item) => (
          <li
            key={item.id}
            className="flex items-center rounded-full border border-line-strong bg-surface pl-4"
          >
            {item.name}
            <button
              type="button"
              aria-label={`Remove ${item.name}`}
              onClick={() => handleRemove(item)}
              className="size-11 shrink-0 text-subtle hover:text-danger"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
