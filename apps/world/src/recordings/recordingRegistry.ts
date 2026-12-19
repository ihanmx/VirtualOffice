/** A recording running in one room of an organization's office (SRS §8.2 recording notice). */
export interface ActiveRecording {
  id: string
  /** Room id the host recorded from ("" = open space). */
  room: string
  /** Host's display name, shown in the notice. */
  by: string
}

type Listener = (organizationId: string) => void

/**
 * Which recordings are running, per organization. Laravel tells the world server through the
 * internal API when a recording starts and stops; every office client shows the notice in that
 * room. In memory only: after a restart Laravel re-sends what is still running.
 */
export class RecordingRegistry {
  private readonly byOrganization = new Map<string, Map<string, ActiveRecording>>()
  private readonly listeners = new Set<Listener>()

  list(organizationId: string): ActiveRecording[] {
    return [...(this.byOrganization.get(organizationId)?.values() ?? [])]
  }

  start(organizationId: string, recording: ActiveRecording): void {
    const recordings = this.byOrganization.get(organizationId) ?? new Map()
    recordings.set(recording.id, recording)
    this.byOrganization.set(organizationId, recordings)
    this.emit(organizationId)
  }

  stop(organizationId: string, id: string): void {
    if (this.byOrganization.get(organizationId)?.delete(id)) this.emit(organizationId)
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(organizationId: string): void {
    this.listeners.forEach((listener) => listener(organizationId))
  }
}
