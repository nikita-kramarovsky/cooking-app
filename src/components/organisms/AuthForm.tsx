import { useState, type SubmitEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { Button } from '../atoms/Button'
import { Field } from '../molecules/Field'
import { Message } from '../atoms/Message'

type Mode = 'signIn' | 'signUp'

export function AuthForm() {
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const signingUp = mode === 'signUp'
  const title = signingUp ? 'Sign up' : 'Sign in'

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')

    const { data, error } = signingUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    setBusy(false)
    if (error) {
      setError(error.message)
    } else if (!data.session) {
      // Sign-up returns no session when the project requires email confirmation.
      setNotice('Check your email for a confirmation link, then sign in.')
      setMode('signIn')
      setPassword('')
    }
  }

  function switchMode() {
    setMode(signingUp ? 'signIn' : 'signUp')
    setError('')
    setNotice('')
  }

  return (
    <section className="mx-auto max-w-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          name="password"
          hint={signingUp ? 'At least 6 characters' : undefined}
          type="password"
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          minLength={signingUp ? 6 : undefined}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Message tone="error">{error}</Message>}
        {notice && <Message tone="success">{notice}</Message>}
        <Button type="submit" disabled={busy} className="w-full">
          {title}
        </Button>
      </form>
      <Button variant="link" onClick={switchMode} className="mt-1 text-sm">
        {signingUp ? 'Have an account? Sign in' : 'New here? Sign up'}
      </Button>
    </section>
  )
}
