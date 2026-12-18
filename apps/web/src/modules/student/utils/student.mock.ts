/**
 * MOCK DATA — UI stage only. Replace with API queries when the backend is connected.
 * Names and numbers are samples shown in docs/ui/04-student-dashboard.
 */
export const studentMock = {
  // User and organization come from the session (useSession in @/modules/auth).
  driveFolder: 'Cirvo Recordings / Mentorship HQ',
  /** Minutes until the student's next session starts. */
  nextSessionInMin: 12,
  unreadMessages: 1,
  notifications: 1,
}
