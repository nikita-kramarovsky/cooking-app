import { render, screen, waitFor } from '@testing-library/react'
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

async function changeEggs(text: string) {
  const user = userEvent.setup()
  await user.clear(screen.getByLabelText('Amount of eggs'))
  await user.type(screen.getByLabelText('Amount of eggs'), `${text}{Enter}`)
}

describe('Pantry', () => {
  beforeEach(async () => {
    tables.pantry_items = [{ id: '1', name: 'eggs', amount: 6, unit: '' }]
    render(<Pantry />)
    await screen.findByText('eggs')
  })

  it('adds an ingredient with its amount and clears the input', async () => {
    await add('  500 ml Milk ')
    expect(await screen.findByText('milk')).toBeInTheDocument()
    expect(tables.pantry_items[1]).toMatchObject({ name: 'milk', amount: 500, unit: 'ml' })
    expect(screen.getByLabelText('Amount of milk')).toHaveValue('500 ml')
    expect(screen.getByLabelText('Ingredient')).toHaveValue('')
  })

  it('changes an amount', async () => {
    await changeEggs('12')
    await waitFor(() => expect(tables.pantry_items[0].amount).toBe(12))
    expect(screen.getByLabelText('Amount of eggs')).toHaveValue('12')
  })

  it('treats a cleared amount as unknown', async () => {
    await changeEggs(' ')
    await waitFor(() => expect(tables.pantry_items[0].amount).toBeNull())
  })

  it('rejects something that is not an amount', async () => {
    await changeEggs('lots')
    expect(await screen.findByRole('alert')).toHaveTextContent(`"lots" isn't an amount`)
    expect(screen.getByLabelText('Amount of eggs')).toHaveValue('6')
    expect(tables.pantry_items[0].amount).toBe(6)
  })

  it('goes back to the saved amount when saving fails', async () => {
    failWith('Could not save')
    await changeEggs('12')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
    expect(screen.getByLabelText('Amount of eggs')).toHaveValue('6')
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
