import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { failWith, tables } from '../../test/fakeSupabase'
import { Recipes } from './Recipes'

const deleteToast = () => screen.getByRole('button', { name: 'Delete Toast', hidden: true })

describe('Recipes', () => {
  beforeEach(async () => {
    tables.recipes = [
      { id: '1', name: 'Toast', servings: 1, ingredients: ['bread'], steps: 'Toast it.' },
    ]
    render(<Recipes />)
    await screen.findByText('Toast')
  })

  it('adds a recipe to the list and closes the form', async () => {
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Add recipe' }))
    await user.type(screen.getByLabelText('Name'), 'Boiled eggs')
    await user.type(screen.getByLabelText(/^Ingredients/), 'eggs')
    await user.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(await screen.findByText('Boiled eggs')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save recipe' })).not.toBeInTheDocument()
    expect(tables.recipes).toHaveLength(2)
  })

  it('deletes a recipe after confirming', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    await userEvent.click(deleteToast())
    await waitFor(() => expect(screen.queryByText('Toast')).not.toBeInTheDocument())
    expect(confirm).toHaveBeenCalledWith('Delete "Toast"?')
    expect(tables.recipes).toEqual([])
  })

  it('keeps the recipe when the confirmation is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    await userEvent.click(deleteToast())
    expect(screen.getByText('Toast')).toBeInTheDocument()
    expect(tables.recipes).toHaveLength(1)
  })

  it('shows an error and keeps the recipe when deleting fails', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    failWith('Could not delete')
    await userEvent.click(deleteToast())
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete')
    expect(screen.getByText('Toast')).toBeInTheDocument()
  })
})
