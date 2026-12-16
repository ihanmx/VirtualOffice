/** Live presence (SRS §7), separate from attendance status. Labels: `presence.<state>`. */
export const PRESENCE_STATES = ['online', 'away', 'busy', 'offline'] as const

export type PresenceState = (typeof PRESENCE_STATES)[number]
