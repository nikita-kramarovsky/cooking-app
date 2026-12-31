import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { resetFake } from './fakeSupabase'

// Every test runs against the in-memory fake, never a real project.
vi.mock('../lib/supabase', () => import('./fakeSupabase'))

beforeEach(resetFake)
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
