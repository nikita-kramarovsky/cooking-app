import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'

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

  const inputClass =
    'mt-1 block w-full rounded border border-stone-300 bg-white px-3 py-2'

  return (
    <section className="mx-auto max-w-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            minLength={signingUp ? 6 : undefined}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {title}
        </button>
      </form>
      <button
        type="button"
        onClick={switchMode}
        className="mt-4 text-sm text-emerald-800 underline"
      >
        {signingUp ? 'Have an account? Sign in' : 'New here? Sign up'}
      </button>
    </section>
  )
}
