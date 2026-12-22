/** The room to walk to when the office opens (`/student/office?room=<id>`). */
export const ROOM_PARAM = 'room'

/** Joining a session: the office page, going to the session's room when it has one. */
export function officeAddress(officePath: string, roomId?: string | null): string {
  return roomId ? `${officePath}?${ROOM_PARAM}=${encodeURIComponent(roomId)}` : officePath
}
