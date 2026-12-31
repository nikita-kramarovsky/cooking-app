import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { failWith, tables } from '../../test/fakeSupabase'
import { Pantry } from './Pantry'

const savedNames = () => tables.pantry_items.map((item) => item.name)

async function add(name: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Ingredient'), name)
  await user.click(screen.getByRole('button', { name: 'Add' }))
}

describe('Pantry', () => {
  beforeEach(async () => {
    tables.pantry_items = [{ id: '1', name: 'eggs' }]
    render(<Pantry />)
    await screen.findByText('eggs')
  })

  it('adds an ingredient, cleans up its name and clears the input', async () => {
    await add('  Milk ')
    expect(await screen.findByText('milk')).toBeInTheDocument()
    expect(savedNames()).toEqual(['eggs', 'milk'])
    expect(screen.getByLabelText('Ingredient')).toHaveValue('')
  })

  it('removes an ingredient', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Remove eggs' }))
    expect(await screen.findByText(/Nothing here yet/)).toBeInTheDocument()
    expect(savedNames()).toEqual([])
  })

  it('warns instead of adding the singular of something already there', async () => {
    await add('egg')
    expect(screen.getByRole('alert')).toHaveTextContent('"eggs" is already in your pantry.')
    expect(savedNames()).toEqual(['eggs'])
  })

  it('shows an error and keeps the input when adding fails', async () => {
    failWith('Could not save')
    await add('milk')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
    expect(screen.getByLabelText('Ingredient')).toHaveValue('milk')
  })

  it('shows an error and keeps the ingredient when removing fails', async () => {
    failWith('Could not delete')
    await userEvent.click(screen.getByRole('button', { name: 'Remove eggs' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete')
    expect(screen.getByText('eggs')).toBeInTheDocument()
  })
})
