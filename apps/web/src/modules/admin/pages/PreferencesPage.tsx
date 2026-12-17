import { PreferencesView } from '@/shared/components/organisms'
import { dailySummary, orgPreferences } from '@/mocks/preferences.mock'

/** Preferences — source: docs/ui/02-admin-dashboard/Setting.png (mock data). */
export function PreferencesPage() {
  return <PreferencesView preferences={orgPreferences} summary={dailySummary} />
}
