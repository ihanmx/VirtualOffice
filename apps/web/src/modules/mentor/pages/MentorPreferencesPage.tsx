import { PreferencesView } from '@/shared/components/organisms'
import { dailySummary, orgPreferences } from '@/mocks/preferences.mock'

/** Preferences — source: docs/ui/03-mentor-dashboard/Setting (1).png (mock data). */
export function MentorPreferencesPage() {
  // TODO(auth): the API decides which of these settings a mentor may save.
  return <PreferencesView preferences={orgPreferences} summary={dailySummary} />
}
