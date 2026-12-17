import { driveConnection, recordings } from '@/mocks/recordings.mock'
import { RecordingsView } from '@/shared/components/organisms'

/** Recordings — source: docs/ui/02-admin-dashboard/Recording(-1).png (shared view). */
export function RecordingsPage() {
  return <RecordingsView drive={driveConnection} recordings={recordings} />
}
