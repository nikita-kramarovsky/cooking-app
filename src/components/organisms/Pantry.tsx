import { useEffect, useState, type SubmitEvent } from 'react'
import { formatAmount, parseAmount, parseIngredient, type Ingredient } from '../../lib/ingredients'
import { matchKey } from '../../lib/matcher'
import { supabase } from '../../lib/supabase'
import { Button } from '../atoms/Button'
import { Loading } from '../atoms/Loading'
import { Message } from '../atoms/Message'
import { ScreenHeader } from '../molecules/ScreenHeader'

type PantryItem = Ingredient & { id: string }

export function Pantry() {
  // null until the first load finishes.
  const [items, setItems] = useState<PantryItem[] | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('pantry_items')
      .select('id, name, amount, unit')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setItems(data)
      })
  }, [])

  async function handleAdd(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const ingredient = parseIngredient(text)
    if (!ingredient.name || !items) return
    const existing = items.find((item) => matchKey(item.name) === matchKey(ingredient.name))
    if (existing) {
      setError(`"${existing.name}" is already in your pantry. Change its amount below.`)
      return
    }

    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('pantry_items')
      .insert(ingredient)
      .select('id, name, amount, unit')
      .single()
    setBusy(false)

    if (error) {
      setError(error.message)
      return
    }
    setItems((current) =>
      [...(current ?? []), data].sort((a, b) => a.name.localeCompare(b.name)),
    )
    setText('')
  }

  /** Returns whether the new amount was saved. */
  async function handleAmountChange(item: PantryItem, amountText: string) {
    const parsed = parseAmount(amountText)
    if (!parsed && amountText.trim()) {
      setError(`"${amountText.trim()}" isn't an amount. Try something like 6 or 500 g.`)
      return false
    }
    setError('')
    const change = parsed ?? { amount: null, unit: '' }
    const { error } = await supabase.from('pantry_items').update(change).eq('id', item.id)
    if (error) {
      setError(error.message)
      return false
    }
    setItems(
      (current) =>
        current?.map((other) => (other.id === item.id ? { ...other, ...change } : other)) ??
        null,
    )
    return true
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
          placeholder="e.g. 6 eggs or 500 g flour"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-w-0 flex-1 rounded border border-line-strong bg-surface px-3 py-2"
        />
        <Button type="submit" disabled={busy || !items || !text.trim()}>
          Add
        </Button>
      </form>
      {error && <Message tone="error" className="mt-2">{error}</Message>}
      {!items && !error && <Loading className="mt-4" />}
      {items?.length === 0 && (
        <Message className="mt-4">Nothing here yet. Add what you have on hand.</Message>
      )}
      {items && items.length > 0 && (
        <>
          <ul className="mt-4 divide-y divide-line rounded border border-line bg-surface">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2 py-1 pl-4">
                <span className="min-w-0 flex-1">{item.name}</span>
                <AmountInput
                  // Remounts after a save, to show the amount as it was saved.
                  key={`${item.amount} ${item.unit}`}
                  item={item}
                  onSave={(amountText) => handleAmountChange(item, amountText)}
                />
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
          <Message className="mt-2 text-sm">
            Leave an amount empty if you have plenty.
          </Message>
        </>
      )}
    </section>
  )
}

type AmountInputProps = {
  item: PantryItem
  onSave: (text: string) => Promise<boolean>
}

/** Saves when it loses focus or on Enter, and goes back if saving fails. */
function AmountInput({ item, onSave }: AmountInputProps) {
  const saved = item.amount === null ? '' : formatAmount(item.amount, item.unit)
  const [text, setText] = useState(saved)

  async function handleBlur() {
    if (text.trim() !== saved && !(await onSave(text))) setText(saved)
  }

  return (
    <input
      aria-label={`Amount of ${item.name}`}
      name="amount"
      autoComplete="off"
      autoCapitalize="none"
      placeholder="plenty"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      className="h-11 w-24 rounded border border-line-strong bg-surface px-3"
    />
  )
}
