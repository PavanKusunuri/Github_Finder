import { useEffect, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { owner } from '../config/profile'
import { CommandPalette } from './CommandPalette'
import { Header } from './Header'

export function Layout() {
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="aurora" aria-hidden="true" />
      <Header onOpenPalette={() => setPaletteOpen(true)} />
      <main id="main" className="page">
        <Outlet />
      </main>
      <footer className="footer">
        Built by {owner.name} with React, TypeScript and the GitHub API.
      </footer>
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      <ScrollRestoration />
    </>
  )
}
