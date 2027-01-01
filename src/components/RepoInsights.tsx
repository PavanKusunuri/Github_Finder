import { useResource } from '../hooks/useResource'
import { getRepos } from '../lib/github'
import { languageBreakdown, topTopics, totalStars } from '../lib/insights'
import { ErrorNotice } from './ErrorNotice'
import { LanguageBars } from './LanguageBars'
import { RepoList } from './RepoList'
import { Tile } from './Tile'

/** Bento tiles and repository list derived from someone's public repositories. */
export function RepoInsights({ login, publicRepos }: { login: string; publicRepos: number }) {
  const { data: repos, error, retry } = useResource(`repos:${login}`, (signal) => getRepos(login, signal))

  if (error) {
    return (
      <div className="span-12">
        <ErrorNotice error={error} onRetry={retry} />
      </div>
    )
  }
  if (!repos) return <div className="skeleton span-12" aria-label="Loading repositories" role="status" />

  const languages = languageBreakdown(repos)
  const topics = topTopics(repos)
  const partial = publicRepos > repos.length
  const stars = totalStars(repos)

  return (
    <>
      <Tile title="Languages" className={topics.length ? 'span-7' : 'span-12'}>
        {languages.length ? <LanguageBars data={languages} /> : <p className="muted">No language data yet.</p>}
        <p className="footnote">
          Primary language of each repository, forks excluded
          {partial && `, from the ${repos.length} most recently updated`}.{stars > 0 && ` Stars earned: ${stars}.`}
        </p>
      </Tile>
      {topics.length > 0 && (
        <Tile title="Topics" className="span-5">
          <ul className="chips">
            {topics.map((topic) => (
              <li key={topic} className="chip">
                {topic}
              </li>
            ))}
          </ul>
        </Tile>
      )}
      <div className="span-12">
        <RepoList repos={repos} />
      </div>
    </>
  )
}
