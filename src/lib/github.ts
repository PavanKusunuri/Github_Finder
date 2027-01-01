// Typed client for the public GitHub REST API.
// Requests are anonymous on purpose: a browser app cannot keep a client secret.

const API = 'https://api.github.com'
const CACHE_TTL = 5 * 60_000

export interface SearchUser {
  id: number
  login: string
  avatar_url: string
  html_url: string
}

export interface GitHubUser extends SearchUser {
  name: string | null
  company: string | null
  blog: string | null
  location: string | null
  bio: string | null
  hireable: boolean | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
}

export interface Repo {
  id: number
  name: string
  html_url: string
  description: string | null
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics?: string[]
  fork: boolean
  archived: boolean
  pushed_at: string
}

export interface SearchResult {
  total_count: number
  items: SearchUser[]
}

export type GitHubErrorKind = 'rate-limit' | 'not-found' | 'network' | 'http'

export class GitHubError extends Error {
  readonly kind: GitHubErrorKind
  readonly resetAt?: Date

  constructor(kind: GitHubErrorKind, message: string, resetAt?: Date) {
    super(message)
    this.name = 'GitHubError'
    this.kind = kind
    this.resetAt = resetAt
  }
}

const cache = new Map<string, { at: number; data: unknown }>()

export const clearCache = () => cache.clear()

function toError(response: Response): GitHubError {
  const { status, headers } = response
  const retryAfter = Number(headers.get('retry-after'))
  const limited =
    status === 429 ||
    (status === 403 && (headers.get('x-ratelimit-remaining') === '0' || retryAfter > 0))

  if (limited) {
    const reset = Number(headers.get('x-ratelimit-reset'))
    const resetAt = retryAfter
      ? new Date(Date.now() + retryAfter * 1000)
      : reset
        ? new Date(reset * 1000)
        : undefined
    return new GitHubError('rate-limit', 'GitHub’s limit for anonymous requests is used up.', resetAt)
  }
  if (status === 404) return new GitHubError('not-found', 'There is no GitHub account by that name.')
  return new GitHubError('http', `GitHub returned an error (${status}).`)
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const hit = cache.get(path)
  if (hit && Date.now() - hit.at < CACHE_TTL) return hit.data as T

  let response: Response
  try {
    response = await fetch(`${API}${path}`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new GitHubError('network', 'Could not reach GitHub. Check your connection.')
  }
  if (!response.ok) throw toError(response)

  const data = (await response.json()) as T
  cache.set(path, { at: Date.now(), data })
  return data
}

export const searchUsers = (query: string, signal?: AbortSignal) =>
  request<SearchResult>(`/search/users?q=${encodeURIComponent(query)}&per_page=24`, signal)

export const getUser = (login: string, signal?: AbortSignal) =>
  request<GitHubUser>(`/users/${encodeURIComponent(login)}`, signal)

export const getRepos = (login: string, signal?: AbortSignal) =>
  request<Repo[]>(`/users/${encodeURIComponent(login)}/repos?per_page=100&sort=pushed`, signal)

/** Profile and repo links are user-written text, so only let http(s) through. */
export function safeUrl(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim()
  if (!trimmed) return undefined
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}
