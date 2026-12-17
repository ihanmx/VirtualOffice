import { dailySummary, orgPreferences } from '@/mocks/preferences.mock'
import { PreferencesView } from '@/shared/components/organisms'

/** Preferences — source: docs/ui/04-student-dashboard/Setting (2).png (shared view). */
export function StudentPreferencesPage() {
  // TODO(auth): the API decides which of these settings a student may save.
  return <PreferencesView preferences={orgPreferences} summary={dailySummary} />
}
