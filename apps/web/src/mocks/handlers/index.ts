import { corsHandlers } from '../server/cors'
import { attendanceHandlers } from './attendance.handlers'
import { authHandlers } from './auth.handlers'
import { calendarHandlers } from './calendar.handlers'
import { mediaHandlers } from './media.handlers'
import { notificationHandlers } from './notifications.handlers'
import { officeHandlers } from './office.handlers'
import { realtimeHandlers } from './realtime.handlers'
import { recordingsHandlers } from './recordings.handlers'
import { worldHandlers } from './world.handlers'

/** Every mocked API endpoint. Add a module's handlers here as its service is connected. */
export const handlers = [
  ...corsHandlers,
  ...authHandlers,
  ...attendanceHandlers,
  ...notificationHandlers,
  ...realtimeHandlers,
  ...worldHandlers,
  ...officeHandlers,
  ...mediaHandlers,
  ...recordingsHandlers,
  ...calendarHandlers,
]
