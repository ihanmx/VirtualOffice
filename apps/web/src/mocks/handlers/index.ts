import { corsHandlers } from '../server/cors'
import { attendanceHandlers } from './attendance.handlers'
import { authHandlers } from './auth.handlers'

/** Every mocked API endpoint. Add a module's handlers here as its service is connected. */
export const handlers = [...corsHandlers, ...authHandlers, ...attendanceHandlers]
