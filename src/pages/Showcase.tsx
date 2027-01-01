import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { ErrorNotice } from '../components/ErrorNotice'
import { RepoInsights } from '../components/RepoInsights'
import { spotlight } from '../components/spotlight'
import { Tile } from '../components/Tile'
import { featuredProjects, owner } from '../config/profile'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useResource } from '../hooks/useResource'
import { getUser } from '../lib/github'

// Each line here points at something that is really in this codebase.
const techniques = [
  ['React 19', 'useEffectEvent, useDeferredValue, useSyncExternalStore'],
  ['TypeScript', 'strict mode, typed API client and errors'],
  ['Modern CSS', 'light-dark(), oklch, view transitions, scroll-driven animation'],
  ['Resilience', 'abortable requests, caching, rate-limit handling'],
  ['Accessibility', 'keyboard command menu, focus styles, reduced motion'],
  ['Quality', 'Vitest and Testing Library, type-checked builds'],
]

export function Showcase() {
  useDocumentTitle(owner.name)
  const { data: user, error, retry } = useResource(`user:${owner.login}`, (signal) => getUser(owner.login, signal))

  return (
    <>
      <div className="hero hero--left">
        <p className="eyebrow">Selected work</p>
        <h1>
          <span className="gradient-text">{owner.name}</span>
        </h1>
        <p className="lead">{user?.bio ?? 'Projects and skills, read live from GitHub.'}</p>
        <div className="actions">
          <a
            className="button button--primary"
            href={`https://github.com/${owner.login}`}
            target="_blank"
            rel="noreferrer"
          >
            GitHub profile <ExternalLink size={15} aria-hidden />
          </a>
        </div>
      </div>

      <div className="bento">
        {featuredProjects.map((project) => (
          <a
            key={project.url}
            className="tile project spot reveal span-6"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            onPointerMove={spotlight}
          >
            <span className="eyebrow">Live project</span>
            <h2>
              {project.name} <ArrowUpRight size={26} aria-hidden />
            </h2>
            <p className="muted">{project.summary}</p>
            <ul className="chips">
              {project.tags.map((tag) => (
                <li key={tag} className="chip">
                  {tag}
                </li>
              ))}
            </ul>
          </a>
        ))}

        <Tile title="Built into this app" className="span-12">
          <dl className="techniques">
            {techniques.map(([name, detail]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd className="muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </Tile>

        {error ? (
          <div className="span-12">
            <ErrorNotice error={error} onRetry={retry} />
          </div>
        ) : user ? (
          <RepoInsights login={owner.login} publicRepos={user.public_repos} />
        ) : (
          <div className="skeleton span-12" role="status" aria-label="Loading GitHub data" />
        )}
      </div>
    </>
  )
}
