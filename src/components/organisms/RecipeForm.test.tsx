import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { failWith, tables } from '../../test/fakeSupabase'
import { RecipeForm } from './RecipeForm'

const onAdded = vi.fn()
const onCancel = vi.fn()

async function fillAndSave(ingredients: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Name'), ' Pancakes ')
  await user.clear(screen.getByLabelText('Servings'))
  await user.type(screen.getByLabelText('Servings'), '4')
  await user.type(screen.getByLabelText(/^Ingredients/), ingredients)
  await user.type(screen.getByLabelText('Steps'), 'Mix.{enter}Fry.')
  await user.click(screen.getByRole('button', { name: 'Save recipe' }))
}

describe('RecipeForm', () => {
  beforeEach(() => {
    onAdded.mockReset()
    onCancel.mockReset()
    render(<RecipeForm onAdded={onAdded} onCancel={onCancel} />)
  })

  it('saves the recipe with a clean ingredient list', async () => {
    await fillAndSave('2 Eggs{enter} 200 g flour {enter}{enter}2 EGGS')
    const recipe = {
      name: 'Pancakes',
      servings: 4,
      ingredients: ['2 eggs', '200 g flour'],
      steps: 'Mix.\nFry.',
    }
    expect(tables.recipes).toEqual([expect.objectContaining(recipe)])
    expect(onAdded).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(recipe))
  })

  it('rejects ingredients that are only whitespace', async () => {
    await fillAndSave(' {enter} ')
    expect(screen.getByRole('alert')).toHaveTextContent('at least one ingredient')
    expect(tables.recipes).toEqual([])
    expect(onAdded).not.toHaveBeenCalled()
  })

  it('shows an error and keeps what was typed when saving fails', async () => {
    failWith('Could not save')
    await fillAndSave('eggs')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
    expect(screen.getByLabelText(/^Ingredients/)).toHaveValue('eggs')
    expect(onAdded).not.toHaveBeenCalled()
  })

  it('cancels without saving', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
    expect(tables.recipes).toEqual([])
  })
})
