// Saved and recently viewed profiles, kept in localStorage and shared across tabs.
import { useSyncExternalStore } from 'react'

export interface ProfileRef {
  login: string
  avatar_url: string
}

type ListName = 'saved' | 'recent'

const EMPTY: ProfileRef[] = []
const listeners = new Set<() => void>()
const snapshots = new Map<ListName, { raw: string | null; value: ProfileRef[] }>()

const isProfileRef = (value: unknown): value is ProfileRef =>
  typeof (value as ProfileRef | null)?.login === 'string' &&
  typeof (value as ProfileRef).avatar_url === 'string'

function read(name: ListName): ProfileRef[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(`gf:${name}`)
  } catch {
    // Storage can be blocked; the lists are then simply empty.
  }
  // useSyncExternalStore needs the same array back until the stored text changes.
  const cached = snapshots.get(name)
  if (cached && cached.raw === raw) return cached.value

  let value = EMPTY
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(parsed)) value = parsed.filter(isProfileRef)
  } catch {
    // Ignore corrupt entries.
  }
  snapshots.set(name, { raw, value })
  return value
}

function write(name: ListName, value: ProfileRef[]) {
  try {
    localStorage.setItem(`gf:${name}`, JSON.stringify(value))
  } catch {
    return
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const without = (list: ProfileRef[], login: string) => list.filter((p) => p.login !== login)

export function rememberProfile({ login, avatar_url }: ProfileRef) {
  write('recent', [{ login, avatar_url }, ...without(read('recent'), login)].slice(0, 8))
}

export function toggleSaved({ login, avatar_url }: ProfileRef) {
  const saved = read('saved')
  const exists = saved.some((p) => p.login === login)
  write('saved', exists ? without(saved, login) : [{ login, avatar_url }, ...saved])
}

export function useProfileList(name: ListName): ProfileRef[] {
  return useSyncExternalStore(subscribe, () => read(name))
}
