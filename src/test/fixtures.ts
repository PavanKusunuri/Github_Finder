import { vi } from 'vitest'
import type { GitHubUser, Repo } from '../lib/github'

export const user: GitHubUser = {
  id: 1,
  login: 'octo',
  avatar_url: 'https://avatars.example/octo.png',
  html_url: 'https://github.com/octo',
  name: 'Octo Cat',
  company: null,
  blog: 'octo.example',
  location: 'Lisbon',
  bio: 'Builds things.',
  hireable: true,
  public_repos: 2,
  public_gists: 0,
  followers: 1500,
  following: 3,
  created_at: '2020-03-01T00:00:00Z',
}

export const repo = (overrides: Partial<Repo> = {}): Repo => ({
  id: 1,
  name: 'hello',
  html_url: 'https://github.com/octo/hello',
  description: null,
  homepage: null,
  language: 'TypeScript',
  stargazers_count: 0,
  forks_count: 0,
  fork: false,
  archived: false,
  pushed_at: '2026-01-01T00:00:00Z',
  ...overrides,
})

export const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init)

/** Replaces fetch with canned GitHub responses. */
export function mockGitHub(overrides: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    '/search/users': () => json({ total_count: 1, items: [user] }),
    '/users/octo/repos': () => json([repo(), repo({ id: 2, name: 'tool', language: 'Go', stargazers_count: 7 })]),
    '/users/octo': () => json(user),
    ...overrides,
  }
  const fetchMock = vi.fn(async (input: string) => {
    const handler = routes[new URL(input).pathname]
    return handler ? handler() : json({}, { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
