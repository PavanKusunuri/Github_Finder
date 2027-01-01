import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <div className="hero">
      <p className="eyebrow">404</p>
      <h1>Nothing here.</h1>
      <Link to="/" viewTransition className="button button--primary">
        Back to search
      </Link>
    </div>
  )
}
