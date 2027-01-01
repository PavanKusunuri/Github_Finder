// Pure functions that turn a list of repositories into a picture of someone's work.
// Forks are left out of skill signals because the code in them is mostly someone else's.
import type { Repo } from './github'

export interface LanguageShare {
  language: string
  count: number
  share: number
}

export type RepoSort = 'stars' | 'updated' | 'name'

const ownWork = (repos: Repo[]) => repos.filter((repo) => !repo.fork)

function countBy(values: string[]): [string, number][] {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
}

export function languageBreakdown(repos: Repo[], limit = 6): LanguageShare[] {
  const languages = ownWork(repos).flatMap((repo) => (repo.language ? [repo.language] : []))
  const sorted = countBy(languages)
  // Only fold into "Other" when it would hide at least two languages.
  const cut = sorted.length > limit + 1 ? limit : sorted.length
  const shown = sorted.slice(0, cut)
  const rest = sorted.slice(cut).reduce((sum, [, count]) => sum + count, 0)
  if (rest > 0) shown.push(['Other', rest])
  return shown.map(([language, count]) => ({ language, count, share: count / languages.length }))
}

export function topTopics(repos: Repo[], limit = 16): string[] {
  return countBy(ownWork(repos).flatMap((repo) => repo.topics ?? []))
    .slice(0, limit)
    .map(([topic]) => topic)
}

export function totalStars(repos: Repo[]): number {
  return ownWork(repos).reduce((sum, repo) => sum + repo.stargazers_count, 0)
}

export function sortRepos(repos: Repo[], sort: RepoSort): Repo[] {
  const byUpdated = (a: Repo, b: Repo) => b.pushed_at.localeCompare(a.pushed_at)
  const compare: Record<RepoSort, (a: Repo, b: Repo) => number> = {
    stars: (a, b) =>
      Number(a.fork) - Number(b.fork) || b.stargazers_count - a.stargazers_count || byUpdated(a, b),
    updated: byUpdated,
    name: (a, b) => a.name.localeCompare(b.name),
  }
  return repos.toSorted(compare[sort])
}
