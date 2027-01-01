import { ExternalLink, GitFork, Star } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { formatCount, timeAgo } from '../lib/format'
import { safeUrl, type Repo } from '../lib/github'
import { sortRepos, type RepoSort } from '../lib/insights'
import { spotlight } from './spotlight'

const PAGE = 9

function RepoCard({ repo }: { repo: Repo }) {
  const demo = safeUrl(repo.homepage)

  return (
    <li className="repo spot" onPointerMove={spotlight}>
      <h3>
        <a href={repo.html_url} target="_blank" rel="noreferrer">
          {repo.name}
        </a>
      </h3>
      {repo.description && <p className="muted">{repo.description}</p>}
      <div className="repo__meta">
        {repo.language && <span className="chip">{repo.language}</span>}
        {repo.fork && <span className="chip">Fork</span>}
        {repo.archived && <span className="chip">Archived</span>}
        <span>
          <Star size={14} aria-hidden /> {formatCount(repo.stargazers_count)}
          <span className="sr-only">stars</span>
        </span>
        <span>
          <GitFork size={14} aria-hidden /> {formatCount(repo.forks_count)}
          <span className="sr-only">forks</span>
        </span>
        <span>Updated {timeAgo(repo.pushed_at)}</span>
        {demo && (
          <a href={demo} target="_blank" rel="noreferrer">
            Live <ExternalLink size={13} aria-hidden />
          </a>
        )}
      </div>
    </li>
  )
}

export function RepoList({ repos }: { repos: Repo[] }) {
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<RepoSort>('stars')
  const [expanded, setExpanded] = useState(false)
  const needle = useDeferredValue(filter.trim().toLowerCase())

  const matches = sortRepos(repos, sort).filter((repo) =>
    [repo.name, repo.description, repo.language, ...(repo.topics ?? [])]
      .join(' ')
      .toLowerCase()
      .includes(needle),
  )
  const visible = expanded ? matches : matches.slice(0, PAGE)

  return (
    <section className="repos" aria-labelledby="repos-title">
      <div className="repos__bar">
        <h2 id="repos-title">Repositories</h2>
        <input
          type="search"
          aria-label="Filter repositories"
          placeholder="Filter by name, language or topic"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
        <select aria-label="Sort repositories" value={sort} onChange={(event) => setSort(event.target.value as RepoSort)}>
          <option value="stars">Most starred</option>
          <option value="updated">Recently updated</option>
          <option value="name">Name</option>
        </select>
      </div>

      {matches.length === 0 ? (
        <p className="muted">{repos.length ? 'No repository matches that filter.' : 'No public repositories yet.'}</p>
      ) : (
        <ul className="repos__grid">
          {visible.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </ul>
      )}

      {matches.length > PAGE && (
        <button type="button" className="button" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show fewer' : `Show all ${matches.length}`}
        </button>
      )}
    </section>
  )
}
