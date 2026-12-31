import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { failWith, tables } from '../../test/fakeSupabase'
import { Tonight } from './Tonight'

const recipe = (name: string, ingredients: string[]) => ({
  id: name,
  name,
  servings: 2,
  ingredients,
  steps: '',
})

async function group(title: string) {
  const heading = await screen.findByRole('heading', { name: title })
  return within(heading.closest('section')!)
}

describe('Tonight', () => {
  it('groups recipes by how many ingredients are missing', async () => {
    tables.pantry_items = [{ id: '1', name: 'eggs', amount: 3, unit: '' }]
    tables.recipes = [
      recipe('Stew', ['beef', 'carrots', 'potatoes']),
      recipe('Pancakes', ['5 eggs', '200 g flour']),
      recipe('Boiled eggs', ['2 eggs']),
    ]
    render(<Tonight />)

    const ready = await group('Ready to cook')
    expect(ready.getByText('Boiled eggs')).toBeInTheDocument()
    expect(ready.queryByText('Pancakes')).not.toBeInTheDocument()

    const almost = await group('Almost there')
    expect(almost.getByText('Pancakes')).toBeInTheDocument()
    expect(almost.getByText('Missing eggs (2 more), flour (200 g)')).toBeInTheDocument()

    expect(screen.queryByText('Stew')).not.toBeInTheDocument()
    expect(screen.getByText(/1 more recipe is missing three/)).toBeInTheDocument()
  })

  it('scales amounts and what is missing with the servings', async () => {
    const user = userEvent.setup()
    tables.pantry_items = [{ id: '1', name: 'eggs', amount: 6, unit: '' }]
    tables.recipes = [recipe('Omelette', ['4 eggs', '1/2 tsp salt', 'pepper'])]
    render(<Tonight />)
    const card = within((await screen.findByText('Omelette')).closest('details')!)
    await user.click(card.getByText('Omelette'))
    const lines = () => card.getAllByRole('listitem').map((item) => item.textContent)
    expect(lines()).toEqual(['4 eggs', '½ tsp salt', 'pepper'])

    await user.click(card.getByRole('button', { name: 'More servings' }))
    await user.click(card.getByRole('button', { name: 'More servings' }))
    expect(card.getByText('Serves 4')).toBeInTheDocument()
    expect(lines()).toEqual(['8 eggs', '1 tsp salt', 'pepper'])
    expect(card.getByText('Missing eggs (2 more), salt (1 tsp), pepper')).toBeInTheDocument()

    const fewer = card.getByRole('button', { name: 'Fewer servings' })
    for (let i = 0; i < 3; i++) await user.click(fewer)
    expect(lines()).toEqual(['2 eggs', '¼ tsp salt', 'pepper'])
    expect(fewer).toBeDisabled()
  })

  it('asks for recipes when there are none', async () => {
    render(<Tonight />)
    expect(await screen.findByText(/Add some recipes/)).toBeInTheDocument()
  })

  it('shows an error instead of loading forever', async () => {
    failWith('Could not load')
    render(<Tonight />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
