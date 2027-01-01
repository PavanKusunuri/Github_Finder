import { ArrowRight, Search, X } from 'lucide-react'
import { useEffect, useEffectEvent, useState, type FormEvent } from 'react'
import { Link, useNavigationType, useSearchParams } from 'react-router'
import { ErrorNotice } from '../components/ErrorNotice'
import { UserCard } from '../components/UserCard'
import { owner } from '../config/profile'
import { useDebounced } from '../hooks/useDebounced'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProfileList, type ProfileRef } from '../hooks/useProfileList'
import { useResource } from '../hooks/useResource'
import { searchUsers } from '../lib/github'

function ProfileShelf({ title, profiles }: { title: string; profiles: ProfileRef[] }) {
  if (!profiles.length) return null
  return (
    <section className="shelf">
      <h2 className="eyebrow">{title}</h2>
      <div className="user-grid">
        {profiles.map((user) => (
          <UserCard key={user.login} user={user} />
        ))}
      </div>
    </section>
  )
}

export function Home() {
  useDocumentTitle()
  const [params, setParams] = useSearchParams()
  const navigationType = useNavigationType()
  // The URL is the source of truth, so a search can be shared and survives "back".
  const query = params.get('q') ?? ''
  const [text, setText] = useState(query)
  const [seenQuery, setSeenQuery] = useState(query)
  const [hint, setHint] = useState('')
  const saved = useProfileList('saved')
  const recent = useProfileList('recent')

  // Follow URL changes made elsewhere (command menu, back button). This page only ever
  // replaces the URL, so its own updates never overwrite what is being typed.
  if (query !== seenQuery) {
    setSeenQuery(query)
    if (navigationType !== 'REPLACE') setText(query)
  }

  const commit = (next: string) => setParams(next ? { q: next } : {}, { replace: true })

  // Search as you type, waiting for a pause to stay inside GitHub's rate limit.
  const typed = useDebounced(text.trim(), 500)
  const commitTyped = useEffectEvent((next: string) => {
    if (next !== query && next === text.trim() && next.length !== 1) commit(next)
  })
  useEffect(() => commitTyped(typed), [typed])

  const search = useResource(query ? `search:${query}` : null, (signal) => searchUsers(query, signal))
  const results = search.data ?? (search.loading ? search.previousData : undefined)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const next = text.trim()
    if (!next) {
      setHint('Type a name or username to search.')
      return
    }
    if (next === query) search.retry()
    else commit(next)
  }

  const clear = () => {
    setText('')
    setHint('')
    commit('')
  }

  const status =
    hint ||
    (search.loading
      ? 'Searching…'
      : search.data
        ? search.data.total_count === 0
          ? `No developers match “${query}”.`
          : `Showing ${search.data.items.length} of ${search.data.total_count.toLocaleString('en')} matches.`
        : '')

  return (
    <>
      <div className="hero">
        <p className="eyebrow">GitHub Finder</p>
        <h1>
          Find developers. <span className="gradient-text">See how they build.</span>
        </h1>
        <p className="lead">
          Search GitHub, then explore anyone’s languages, topics and standout repositories at a glance.
        </p>
        <form role="search" className="search" onSubmit={onSubmit}>
          <Search size={20} aria-hidden />
          <input
            name="q"
            aria-label="Search GitHub users"
            placeholder="Search by name or username"
            autoComplete="off"
            spellCheck={false}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setHint('')
            }}
          />
          {(text || query) && (
            <button type="button" className="icon-button" onClick={clear} aria-label="Clear search">
              <X size={17} aria-hidden />
            </button>
          )}
          <button type="submit" className="button button--primary">
            Search
          </button>
        </form>
        <p className="status muted" role="status">
          {status}
        </p>
      </div>

      {search.error ? <ErrorNotice error={search.error} onRetry={search.retry} /> : null}

      {query && !search.error && (
        <div className={`user-grid${search.loading ? ' is-stale' : ''}`}>
          {results
            ? results.items.map((user) => <UserCard key={user.id} user={user} />)
            : Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton skeleton--card" />)}
        </div>
      )}

      {!query && (
        <>
          <ProfileShelf title="Saved" profiles={saved} />
          <ProfileShelf
            title="Recently viewed"
            profiles={recent.filter((r) => !saved.some((s) => s.login === r.login))}
          />
          <Link to="/showcase" viewTransition className="feature">
            <span>
              <span className="eyebrow">Made by</span>
              <strong>{owner.name}</strong>
              <span className="muted">Live projects, languages and repositories</span>
            </span>
            <span className="button">
              See my work <ArrowRight size={16} aria-hidden />
            </span>
          </Link>
        </>
      )}
    </>
  )
}
