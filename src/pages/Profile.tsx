import { ArrowLeft, Bookmark, Building2, CalendarDays, ExternalLink, Link2, MapPin } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ErrorNotice } from '../components/ErrorNotice'
import { RepoInsights } from '../components/RepoInsights'
import { Stats } from '../components/Stats'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { rememberProfile, toggleSaved, useProfileList } from '../hooks/useProfileList'
import { useResource } from '../hooks/useResource'
import { formatMonth } from '../lib/format'
import { getUser, safeUrl, type GitHubUser } from '../lib/github'

interface FromCard {
  avatar?: string
  search?: string
}

function Identity({ user }: { user: GitHubUser }) {
  const saved = useProfileList('saved').some((p) => p.login === user.login)
  const website = safeUrl(user.blog)

  return (
    <div className="identity__text">
      <h1>{user.name ?? user.login}</h1>
      <p className="mono muted">@{user.login}</p>
      {user.hireable && <p className="badge">Open to work</p>}
      {user.bio && <p>{user.bio}</p>}
      <ul className="facts">
        {user.company && (
          <li>
            <Building2 size={15} aria-hidden /> <span className="sr-only">Company: </span>
            {user.company}
          </li>
        )}
        {user.location && (
          <li>
            <MapPin size={15} aria-hidden /> <span className="sr-only">Location: </span>
            {user.location}
          </li>
        )}
        {website && (
          <li>
            <Link2 size={15} aria-hidden /> <span className="sr-only">Website: </span>
            <a href={website} target="_blank" rel="noreferrer">
              {website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            </a>
          </li>
        )}
        <li>
          <CalendarDays size={15} aria-hidden /> Joined {formatMonth(user.created_at)}
        </li>
      </ul>
      <div className="actions">
        <a className="button button--primary" href={user.html_url} target="_blank" rel="noreferrer">
          View on GitHub <ExternalLink size={15} aria-hidden />
        </a>
        <button type="button" className="button" aria-pressed={saved} onClick={() => toggleSaved(user)}>
          <Bookmark size={15} aria-hidden fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  )
}

function ProfileView({ login }: { login: string }) {
  const from = useLocation().state as FromCard | null
  const { data: user, error, retry } = useResource(`user:${login}`, (signal) => getUser(login, signal))
  useDocumentTitle(user?.name ?? login)

  useEffect(() => {
    if (user) rememberProfile(user)
  }, [user])

  // The card's avatar is shown straight away so the view transition has somewhere to land.
  const avatar = from?.avatar ?? user?.avatar_url

  return (
    <>
      <Link to={`/${from?.search ?? ''}`} viewTransition className="back">
        <ArrowLeft size={16} aria-hidden /> Back to search
      </Link>
      {error ? (
        <ErrorNotice error={error} onRetry={retry} />
      ) : (
        <div className="bento">
          <section className="tile identity span-12">
            {avatar ? (
              <img className="identity__avatar" src={avatar} alt="" width="160" height="160" />
            ) : (
              <div className="skeleton identity__avatar" />
            )}
            {user ? <Identity user={user} /> : <div className="skeleton skeleton--text" role="status" aria-label="Loading profile" />}
          </section>
          {user && (
            <>
              <Stats user={user} />
              <RepoInsights login={user.login} publicRepos={user.public_repos} />
            </>
          )}
        </div>
      )}
    </>
  )
}

export function Profile() {
  const { login = '' } = useParams()
  return <ProfileView key={login} login={login} />
}
