/**
 * MOCK DATA — UI stage only. Replace with API queries when the backend is connected.
 * Names and numbers are samples shown in docs/ui/03-mentor-dashboard.
 */
export const mentorMock = {
  user: { name: 'Yusuf Adel', firstName: 'Yusuf', role: 'Mentor' },
  organization: { name: 'Mentorship HQ', timezone: 'Asia/Riyadh' },
  driveFolder: 'Cirvo Recordings / Mentorship HQ',
  /** Start of the mentor's next session today (HH:mm, org time zone). */
  nextSessionAt: '18:00',
  unreadMessages: 2,
  pendingRequests: 2,
  notifications: 1,
}
