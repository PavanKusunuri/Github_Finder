import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { clearCache } from '../lib/github'

// jsdom has no layout, so scrolling is a no-op there.
window.scrollTo = () => {}

afterEach(() => {
  cleanup()
  clearCache()
  localStorage.clear()
  vi.unstubAllGlobals()
})
