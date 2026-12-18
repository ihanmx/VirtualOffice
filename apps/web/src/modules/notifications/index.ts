/**
 * Notifications module public API: the top-bar bell, fed by `GET /notifications` and pushed live
 * on the user's private channel (Laravel broadcast notifications over Reverb).
 */
export { NotificationsBell } from './components/NotificationsBell'
export { useNotifications } from './hooks/useNotifications'
