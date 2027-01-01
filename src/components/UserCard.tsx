import { ArrowUpRight } from 'lucide-react'
import { Link, useLocation, useViewTransitionState } from 'react-router'
import type { ProfileRef } from '../hooks/useProfileList'
import { spotlight } from './spotlight'

export function UserCard({ user }: { user: ProfileRef }) {
  const { search } = useLocation()
  const to = `/user/${user.login}`
  // Only the card being opened gets the shared name, so the avatar morphs into the profile.
  const morphing = useViewTransitionState(to)

  return (
    <Link
      to={to}
      viewTransition
      state={{ avatar: user.avatar_url, search }}
      className="user-card spot"
      onPointerMove={spotlight}
    >
      <img
        src={user.avatar_url}
        alt=""
        width="52"
        height="52"
        loading="lazy"
        style={morphing ? { viewTransitionName: 'avatar' } : undefined}
      />
      <span className="user-card__login">{user.login}</span>
      <ArrowUpRight size={18} aria-hidden />
    </Link>
  )
}
