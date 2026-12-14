import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react'
import { toApiError } from '@/services/api'

export interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
  /** Unix ms of the last successful load. */
  updatedAt: number | null
  reload: () => void
}

interface Options {
  /**
   * Keep showing the previous result while new deps load (e.g. paging a
   * table). Off by default so a different site/day never shows stale data.
   */
  keepPreviousData?: boolean
}

/**
 * Runs an abortable async loader whenever `deps` change. Stale responses are
 * discarded and in-flight requests are aborted on change/unmount.
 */
export function useAsync<T>(
  loader: ((signal: AbortSignal) => Promise<T>) | null,
  deps: DependencyList,
  { keepPreviousData = false }: Options = {},
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(loader !== null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  const keepRef = useRef(keepPreviousData)
  const loaderRef = useRef(loader)
  // Keep the latest loader without re-running the fetch effect on every render.
  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    const run = loaderRef.current
    if (!run) {
      // Inputs are incomplete (e.g. waiting on another request): never keep
      // a result that belonged to the previous inputs.
      if (!keepRef.current) setData(null)
      setLoading(false)
      return
    }
    const controller = new AbortController()
    if (!keepRef.current) setData(null)
    setLoading(true)
    setError(null)
    run(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setData(result)
        setUpdatedAt(Date.now())
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        const err = toApiError(e)
        if (err.isCanceled) return
        setError(err.message)
        setLoading(false)
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { data, error, loading, updatedAt, reload }
}
