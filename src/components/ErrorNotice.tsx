import { GitHubError } from '../lib/github'

export function ErrorNotice({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const known = error instanceof GitHubError ? error : undefined

  return (
    <div className="notice" role="alert">
      <p>{known?.message ?? 'Something went wrong.'}</p>
      {known?.resetAt && (
        <p className="muted">
          Try again after {known.resetAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.
        </p>
      )}
      {known?.kind !== 'not-found' && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
