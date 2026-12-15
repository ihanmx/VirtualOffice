/**
 * Auth module public API.
 *
 * Current state: UI only. The pages are not connected to the backend.
 * The API layer (api/, hooks/, schema/, types/, utils/auth.mappers.ts, utils/applyServerErrors.ts)
 * is kept but NOT wired; it will be activated together with the Laravel backend.
 */
export { authRoutes } from './routes'
