import { useState } from 'react'

/** The current date, captured once when the component mounts (keeps renders pure). */
export function useToday(): Date {
  const [today] = useState(() => new Date())
  return today
}
