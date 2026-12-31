import { useState, type SubmitEvent } from 'react'
import { normalize } from '../../lib/ingredients'
import { supabase } from '../../lib/supabase'
import type { Recipe } from '../../lib/types'
import { Button } from '../atoms/Button'
import { Field, TextAreaField } from '../molecules/Field'
import { Message } from '../atoms/Message'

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

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 rounded border border-line bg-surface p-4"
    >
      <Field
        label="Name"
        name="recipe-name"
        autoComplete="off"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Field
        label="Servings"
        name="servings"
        type="number"
        min={1}
        required
        value={servings}
        onChange={(e) => setServings(e.target.value)}
      />
      <TextAreaField
        label="Ingredients, one per line, with amounts for these servings"
        name="ingredients"
        autoCapitalize="none"
        rows={5}
        required
        placeholder={'2 eggs\n200 g flour\nsalt'}
        value={ingredientText}
        onChange={(e) => setIngredientText(e.target.value)}
      />
      <TextAreaField
        label="Steps"
        name="steps"
        rows={5}
        value={steps}
        onChange={(e) => setSteps(e.target.value)}
      />
      {error && <Message tone="error">{error}</Message>}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={busy}>
          Save recipe
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
