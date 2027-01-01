import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { useProfileList } from '../hooks/useProfileList'
import { nextTheme, setTheme, useTheme } from '../hooks/useTheme'

interface Command {
  id: string
  label: string
  run: () => void
}

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listId = useId()
  const navigate = useNavigate()
  const theme = useTheme()
  const saved = useProfileList('saved')
  const recent = useProfileList('recent')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    // A modal <dialog> gives focus trapping, Escape and focus return for free.
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
  }, [])

  const close = () => {
    if (dialogRef.current?.close) dialogRef.current.close()
    else onClose()
  }

  const go = (to: string) => () => navigate(to, { viewTransition: true })
  const term = query.trim()
  const profiles = [...new Set([...saved, ...recent].map((p) => p.login))]

  const typed: Command[] = term
    ? [
        { id: 'search', label: `Search for “${term}”`, run: go(`/?q=${encodeURIComponent(term)}`) },
        { id: 'open', label: `Open profile “${term}”`, run: go(`/user/${encodeURIComponent(term)}`) },
      ]
    : []

  const fixed: Command[] = [
    { id: 'home', label: 'Go to Explore', run: go('/') },
    { id: 'showcase', label: 'Go to My work', run: go('/showcase') },
    { id: 'about', label: 'Go to About', run: go('/about') },
    { id: 'theme', label: `Switch theme to ${nextTheme(theme)}`, run: () => setTheme(nextTheme(theme)) },
    ...profiles.map((login) => ({ id: `user-${login}`, label: `Profile: ${login}`, run: go(`/user/${login}`) })),
  ]

  const commands = [
    ...fixed.filter((command) => command.label.toLowerCase().includes(term.toLowerCase())),
    ...typed,
  ]
  const index = Math.min(active, commands.length - 1)

  const run = (command: Command) => {
    close()
    command.run()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((index + step + commands.length) % commands.length)
    } else if (event.key === 'Enter' && commands[index]) {
      event.preventDefault()
      run(commands[index])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Command menu"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <input
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={commands[index] && `${listId}-${commands[index].id}`}
        aria-label="Type a command or a username"
        placeholder="Type a command or a username…"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Commands">
        {commands.map((command, i) => (
          <li
            key={command.id}
            id={`${listId}-${command.id}`}
            role="option"
            aria-selected={i === index}
            onPointerMove={() => setActive(i)}
            onClick={() => run(command)}
          >
            {command.label}
          </li>
        ))}
      </ul>
    </dialog>
  )
}
