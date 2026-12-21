import { paths } from '@/app/router/paths'
import type { Role } from '@/modules/auth'

type Area = 'admin' | 'mentor' | 'student'

const areaFor = (role: Role | undefined): Area | undefined =>
  role === 'org_admin' || role === 'super_admin'
    ? 'admin'
    : role === 'mentor' || role === 'student'
      ? role
      : undefined

/** Pages per area: one entry per notification type, the area's page that shows it. */
const PAGES: Record<string, Record<Area, string>> = {
  schedule: {
    admin: paths.admin.schedules,
    mentor: paths.mentor.sessions,
    student: paths.student.schedule,
  },
  myAttendance: {
    admin: paths.admin.attendanceToday,
    mentor: paths.mentor.myAttendance,
    student: paths.student.attendance,
  },
  reviews: {
    admin: paths.admin.attendanceToday,
    mentor: paths.mentor.studentAttendance,
    student: paths.student.attendance,
  },
  recordings: {
    admin: paths.admin.recordings,
    mentor: paths.mentor.recordings,
    student: paths.student.recordings,
  },
  office: { admin: paths.admin.office, mentor: paths.mentor.office, student: paths.student.office },
}

const PAGE_FOR_KIND: Record<string, keyof typeof PAGES> = {
  'schedule.changed': 'schedule',
  'schedule.exception': 'schedule',
  'attendance.late': 'myAttendance',
  'attendance.corrected': 'myAttendance',
  'attendance.member_late': 'reviews',
  'attendance.review_requested': 'reviews',
  'correction_request.created': 'reviews',
  'correction_request.applied': 'reviews',
  'correction_request.dismissed': 'reviews',
  'recording.upload_failed': 'recordings',
  'guest.waiting': 'office',
}

const MESSAGES: Record<Area, string> = {
  admin: paths.admin.messages,
  mentor: paths.mentor.messages,
  student: paths.student.messages,
}

/**
 * Where a notification takes you, by its backend type and your role. Messages open their
 * conversation (`subject_id`). Unknown types go nowhere (the click only marks them read).
 */
export function notificationLink(
  kind: string,
  subjectId: string | undefined,
  role: Role | undefined,
): string | undefined {
  const area = areaFor(role)
  if (!area) return undefined
  if (kind === 'message') {
    return subjectId
      ? `${MESSAGES[area]}?conversation=${encodeURIComponent(subjectId)}`
      : MESSAGES[area]
  }
  const page = PAGE_FOR_KIND[kind]
  return page && PAGES[page]?.[area]
}
