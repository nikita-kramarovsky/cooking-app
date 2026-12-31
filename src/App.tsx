import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthForm } from './components/AuthForm'
import { supabase } from './lib/supabase'

function App() {
  // undefined while the saved session is loading, null when signed out.
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    // Fires once on subscribe with the saved session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold">Cook From Your Pantry</h1>
          {session && (
            <button
              type="button"
              onClick={() => supabase.auth.signOut({ scope: 'local' })}
              className="text-sm text-stone-600 underline"
            >
              Sign out
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6">
        {session === null && <AuthForm />}
        {session && (
          <p className="text-stone-600">Signed in as {session.user.email}</p>
        )}
      </main>
    </div>
  )
}

export default App
