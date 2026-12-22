/** One line of an audit log: who did what, when and why. */
export interface AuditEntry {
  id: string
  /** e.g. "schedule.deleted"; sentences: `admin.audit.actions.<action>`, else a generic one. */
  action: string
  /** Values for the action's sentence (actor, target, room…). */
  params: Record<string, string>
  at: Date
  reason?: string
  /** The organization it is about (platform log only). */
  organization?: string
  /** Before → after. `labelPrefix` translates both as `${labelPrefix}.${value}`. */
  change?: { from: string; to: string; labelPrefix?: string }
}
