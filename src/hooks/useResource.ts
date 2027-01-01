import { useCallback, useEffect, useEffectEvent, useState } from 'react'

interface Settled<T> {
  id: string
  data?: T
  error?: unknown
}

/** Loads data for a key, aborting stale requests. Pass a null key to stay idle. */
export function useResource<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T>>()
  const id = key === null ? null : `${attempt}:${key}`
  const run = useEffectEvent(load)

  useEffect(() => {
    if (id === null) return
    const controller = new AbortController()
    run(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setSettled({ id, data })
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setSettled({ id, error })
      },
    )
    return () => controller.abort()
  }, [id])

  const current = settled && settled.id === id ? settled : undefined
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return {
    data: current?.data,
    /** Last successful result, handy for keeping a list on screen while the next one loads. */
    previousData: key === null ? undefined : settled?.data,
    error: current?.error,
    loading: id !== null && !current,
    retry,
  }
}
