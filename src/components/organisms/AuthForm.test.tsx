import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { supabase } from '../../test/fakeSupabase'
import { AuthForm } from './AuthForm'

const { signInWithPassword, signUp } = supabase.auth
const credentials = { email: 'cook@example.com', password: 'secret1' }

async function fillAndSubmit(button: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), credentials.email)
  await user.type(screen.getByLabelText('Password'), credentials.password)
  await user.click(screen.getByRole('button', { name: button }))
}

describe('AuthForm', () => {
  beforeEach(() => {
    render(<AuthForm />)
  })

  it('signs in with the typed email and password', async () => {
    signInWithPassword.mockResolvedValue({ data: { session: {} }, error: null })
    await fillAndSubmit('Sign in')
    expect(signInWithPassword).toHaveBeenCalledExactlyOnceWith(credentials)
    expect(signUp).not.toHaveBeenCalled()
  })

  it('shows an error for a bad login', async () => {
    signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { message: 'Invalid login credentials' },
    })
    await fillAndSubmit('Sign in')
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials')
  })

  it('switches to sign up, shows the password rule and creates an account', async () => {
    signUp.mockResolvedValue({ data: { session: {} }, error: null })
    await userEvent.click(screen.getByRole('button', { name: /New here/ }))
    expect(screen.getByText('At least 6 characters')).toBeInTheDocument()
    await fillAndSubmit('Sign up')
    expect(signUp).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(credentials))
    expect(signInWithPassword).not.toHaveBeenCalled()
  })

  it('asks to confirm the email when sign up returns no session', async () => {
    signUp.mockResolvedValue({ data: { session: null }, error: null })
    await userEvent.click(screen.getByRole('button', { name: /New here/ }))
    await fillAndSubmit('Sign up')
    expect(await screen.findByRole('status')).toHaveTextContent('Check your email')
  })
})
