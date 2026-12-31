import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthForm } from './components/organisms/AuthForm'
import { Button } from './components/atoms/Button'
import { Loading } from './components/atoms/Loading'
import { Pantry } from './components/organisms/Pantry'
import { Recipes } from './components/organisms/Recipes'
import { Tonight } from './components/organisms/Tonight'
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
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-15 max-w-2xl items-center justify-between gap-4 px-4">
          <h1 className="text-lg font-semibold sm:text-xl">Cook From Your Pantry</h1>
          {session && (
            <Button
              variant="quiet"
              onClick={() => supabase.auth.signOut({ scope: 'local' })}
              className="shrink-0 text-sm"
            >
              Sign out
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6 wrap-anywhere">
        {session === undefined && <Loading />}
        {session === null && <AuthForm />}
        {session && (
          <>
            <nav className="mb-6 flex gap-4 border-b border-line">
              {tabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-current={tab === name ? 'page' : undefined}
                  onClick={() => setTab(name)}
                  className="-mb-px h-11 border-b-2 border-transparent text-muted aria-[current=page]:border-brand aria-[current=page]:font-medium aria-[current=page]:text-ink"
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
