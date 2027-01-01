import { formatCount } from '../lib/format'
import type { GitHubUser } from '../lib/github'
import { Tile } from './Tile'

export function Stats({ user }: { user: GitHubUser }) {
  const stats = [
    ['Followers', user.followers],
    ['Following', user.following],
    ['Public repos', user.public_repos],
    ['Public gists', user.public_gists],
  ] as const

  return stats.map(([label, value]) => (
    <Tile key={label} className="span-3 stat">
      <p className="stat__value">{formatCount(value)}</p>
      <p className="muted">{label}</p>
    </Tile>
  ))
}
