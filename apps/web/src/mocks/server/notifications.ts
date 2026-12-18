import { channels, mockRealtime, NOTIFICATION_EVENT } from './realtime'

/**
 * MOCK BACKEND — Laravel database notifications (`notifications` table) + broadcast notifications.
 * Kept in localStorage (`vo.mock.server.notifications`). `data.kind` is the stable type the app
 * reads (docs/api/realtime-contract.md); `type` is the PHP class name, which the app ignores.
 */

export type NotificationKind =
  | 'attendance.late'
  | 'attendance.member_late'
  | 'attendance.corrected'
  | 'attendance.review_requested'
  | 'recording.upload_failed'
  | 'schedule.changed'

export interface MockNotification {
  id: string
  type: string
  data: { kind: NotificationKind } & Record<string, string | number>
  read_at: string | null
  created_at: string
}

type Db = Record<string, MockNotification[]>

const KEY = 'vo.mock.server.notifications'
const HOUR = 3_600_000

const CLASS_NAMES: Record<NotificationKind, string> = {
  'attendance.late': 'App\\Notifications\\YouWereLate',
  'attendance.member_late': 'App\\Notifications\\MemberLate',
  'attendance.corrected': 'App\\Notifications\\AttendanceCorrected',
  'attendance.review_requested': 'App\\Notifications\\AttendanceReviewRequested',
  'recording.upload_failed': 'App\\Notifications\\RecordingUploadFailed',
  'schedule.changed': 'App\\Notifications\\ScheduleChanged',
}

function make(kind: NotificationKind, data: Record<string, string | number>, at: number) {
  return {
    id: crypto.randomUUID(),
    type: CLASS_NAMES[kind],
    data: { kind, ...data },
    read_at: null,
    created_at: new Date(at).toISOString(),
  } satisfies MockNotification
}

/** What each demo account finds in the bell the first time (matches the old badge counts). */
function seed(userId: string, now: number): MockNotification[] {
  switch (userId) {
    case 'u-admin':
      return [
        make(
          'attendance.review_requested',
          { member: 'Mariam Tarek', session: 'Frontend cohort' },
          now - 2 * HOUR,
        ),
        make('recording.upload_failed', { recording: 'Evening track Q&A' }, now - 5 * HOUR),
      ]
    case 'u-mentor':
      return [make('attendance.member_late', { member: 'Ziad Morsi', minutes: 12 }, now - HOUR)]
    case 'u-student':
      return [
        make('schedule.changed', { session: 'Project review', day: 'Wednesday' }, now - 3 * HOUR),
      ]
    default:
      return []
  }
}

function load(): Db {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Db
  } catch {
    return {}
  }
}

function withUser<T>(userId: string, now: number, fn: (list: MockNotification[]) => T): T {
  const db = load()
  const list = (db[userId] ??= seed(userId, now))
  const result = fn(list)
  window.localStorage.setItem(KEY, JSON.stringify(db))
  return result
}

export const mockNotifications = {
  /** Newest first. */
  list: (userId: string, now: number) =>
    withUser(userId, now, (list) =>
      [...list].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 30),
    ),

  markRead: (userId: string, id: string, now: number) =>
    withUser(userId, now, (list) => {
      const item = list.find((n) => n.id === id)
      if (item && !item.read_at) item.read_at = new Date(now).toISOString()
      return !!item
    }),

  markAllRead: (userId: string, now: number) =>
    withUser(userId, now, (list) => {
      for (const item of list) item.read_at ??= new Date(now).toISOString()
    }),

  /** `$user->notify(...)`: store it and broadcast it on the user's private channel. */
  notify(
    userId: string,
    kind: NotificationKind,
    data: Record<string, string | number>,
    now: number,
  ) {
    const notification = make(kind, data, now)
    withUser(userId, now, (list) => list.push(notification))
    mockRealtime.publish({
      channel: channels.user(userId),
      event: NOTIFICATION_EVENT,
      // Laravel's broadcast payload: the notification data plus id and type.
      data: { id: notification.id, type: notification.type, ...notification.data },
    })
  },
}
