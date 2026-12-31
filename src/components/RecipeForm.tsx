import { useState, type SubmitEvent } from 'react'
import { normalize } from '../lib/matcher'
import { supabase } from '../lib/supabase'
import type { Recipe } from '../lib/types'

type Props = {
  onAdded: (recipe: Recipe) => void
  onCancel: () => void
}

export function RecipeForm({ onAdded, onCancel }: Props) {
  const [name, setName] = useState('')
  const [servings, setServings] = useState('2')
  const [ingredientText, setIngredientText] = useState('')
  const [steps, setSteps] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const ingredients = [
      ...new Set(ingredientText.split('\n').map(normalize).filter(Boolean)),
    ]
    if (!name.trim() || ingredients.length === 0) {
      setError('Add a name and at least one ingredient.')
      return
    }

    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('recipes')
      .insert({
        name: name.trim(),
        servings: Number(servings),
        ingredients,
        steps: steps.trim(),
      })
      .select('id, name, servings, ingredients, steps')
      .single()
    setBusy(false)

    if (error) setError(error.message)
    else onAdded(data)
  }

  const labelClass = 'block text-sm font-medium'
  const inputClass =
    'mt-1 block w-full rounded border border-stone-300 bg-white px-3 py-2 text-base font-normal'

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 rounded border border-stone-200 bg-white p-4"
    >
      <label className={labelClass}>
        Name
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        Servings
        <input
          type="number"
          min={1}
          required
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        Ingredients, one per line, without quantities
        <textarea
          rows={5}
          required
          placeholder={'eggs\nbutter\nflour'}
          value={ingredientText}
          onChange={(e) => setIngredientText(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        Steps
        <textarea
          rows={5}
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          className={inputClass}
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={busy}
          className="rounded bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          Save recipe
        </button>
        <button type="button" onClick={onCancel} className="text-stone-600 underline">
          Cancel
        </button>
      </div>
    </form>
  )
}
