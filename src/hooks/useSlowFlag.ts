import { useEffect, useState } from 'react'

/** True once `active` has stayed true for longer than `afterMs`. */
export function useSlowFlag(active: boolean, afterMs = 8_000): boolean {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!active) return
    const id = window.setTimeout(() => setSlow(true), afterMs)
    return () => {
      window.clearTimeout(id)
      setSlow(false)
    }
  }, [active, afterMs])
  return slow
}
