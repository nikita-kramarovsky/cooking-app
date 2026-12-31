import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthForm } from './components/AuthForm'
import { Pantry } from './components/Pantry'
import { Recipes } from './components/Recipes'
import { Tonight } from './components/Tonight'
import { supabase } from './lib/supabase'

const tabs = ['Tonight', 'Recipes', 'Pantry'] as const

function App() {
  // undefined while the saved session is loading, null when signed out.
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [tab, setTab] = useState<(typeof tabs)[number]>('Tonight')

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
          <>
            <nav className="mb-6 flex gap-4 border-b border-stone-200">
              {tabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-current={tab === name ? 'page' : undefined}
                  onClick={() => setTab(name)}
                  className="-mb-px border-b-2 border-transparent pb-2 text-stone-600 aria-[current=page]:border-emerald-700 aria-[current=page]:font-medium aria-[current=page]:text-stone-900"
                >
                  {name}
                </button>
              ))}
            </nav>
            {tab === 'Tonight' && <Tonight />}
            {tab === 'Recipes' && <Recipes />}
            {tab === 'Pantry' && <Pantry />}
          </>
        )}
      </main>
    </div>
  )
}

export default App
