import { describe, expect, it } from 'vitest'
import { getUser, safeUrl } from '../lib/github'
import { languageBreakdown, sortRepos, totalStars } from '../lib/insights'
import { json, mockGitHub, repo } from './fixtures'

describe('insights', () => {
  it('counts languages from own repositories only', () => {
    const result = languageBreakdown([
      repo({ id: 1, language: 'Go' }),
      repo({ id: 2, language: 'Go' }),
      repo({ id: 3, language: 'Ruby' }),
      repo({ id: 4, language: 'C', fork: true }),
      repo({ id: 5, language: null }),
    ])
    expect(result.map((r) => [r.language, r.count])).toEqual([
      ['Go', 2],
      ['Ruby', 1],
    ])
    expect(result[0].share).toBeCloseTo(2 / 3)
  })

  it('folds a long tail into Other', () => {
    const repos = ['A', 'B', 'C', 'D'].map((language, id) => repo({ id, language }))
    expect(languageBreakdown(repos, 2).map((r) => r.language)).toEqual(['A', 'B', 'Other'])
  })

  it('ignores forks in star totals and ranks them last', () => {
    const repos = [repo({ id: 1, name: 'forked', fork: true, stargazers_count: 99 }), repo({ id: 2, name: 'mine', stargazers_count: 1 })]
    expect(totalStars(repos)).toBe(1)
    expect(sortRepos(repos, 'stars').map((r) => r.name)).toEqual(['mine', 'forked'])
  })
})

describe('safeUrl', () => {
  it('adds a scheme and rejects script URLs', () => {
    expect(safeUrl('example.dev')).toBe('https://example.dev/')
    expect(safeUrl('javascript:alert(1)')).toBeUndefined()
    expect(safeUrl('')).toBeUndefined()
  })
})

describe('GitHub client', () => {
  it('reports a used-up rate limit with its reset time', async () => {
    mockGitHub({
      '/users/octo': () =>
        json({}, { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '2000000000' } }),
    })
    await expect(getUser('octo')).rejects.toMatchObject({
      kind: 'rate-limit',
      resetAt: new Date(2_000_000_000_000),
    })
  })

  it('reports unknown accounts', async () => {
    mockGitHub()
    await expect(getUser('nobody')).rejects.toMatchObject({ kind: 'not-found' })
  })

  it('serves repeat requests from cache', async () => {
    const fetchMock = mockGitHub()
    await getUser('octo')
    await getUser('octo')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
