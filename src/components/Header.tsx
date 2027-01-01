import { Command, Monitor, Moon, Sun } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { nextTheme, setTheme, useTheme } from '../hooks/useTheme'

const themeIcons = { system: Monitor, light: Sun, dark: Moon }

export function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const theme = useTheme()
  const ThemeIcon = themeIcons[theme]

  return (
    <header className="header">
      <Link to="/" viewTransition className="brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <span>GitHub Finder</span>
      </Link>
      <nav aria-label="Main">
        <NavLink to="/" end viewTransition>
          Explore
        </NavLink>
        <NavLink to="/showcase" viewTransition>
          My work
        </NavLink>
        <NavLink to="/about" viewTransition>
          About
        </NavLink>
      </nav>
      <div className="header__actions">
        <button type="button" className="icon-button" onClick={onOpenPalette} aria-label="Open command menu">
          <Command size={17} aria-hidden />
          <kbd>K</kbd>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => setTheme(nextTheme(theme))}
          aria-label={`Theme: ${theme}. Switch to ${nextTheme(theme)}`}
          title={`Theme: ${theme}`}
        >
          <ThemeIcon size={17} aria-hidden />
        </button>
      </div>
    </header>
  )
}
