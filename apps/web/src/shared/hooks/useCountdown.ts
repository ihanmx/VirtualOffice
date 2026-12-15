import { useCallback, useEffect, useState } from 'react'

/** Seconds countdown, e.g. "Resend in 24s". `start(n)` (re)starts it; `remaining` hits 0 when done. */
export function useCountdown() {
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (remaining <= 0) return
    const timer = window.setTimeout(() => setRemaining((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [remaining])

  const start = useCallback((seconds: number) => setRemaining(seconds), [])

  return { remaining, isRunning: remaining > 0, start }
}
