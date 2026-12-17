import { driveConnection, recordings } from '@/mocks/recordings.mock'
import { RecordingsView } from '@/shared/components/organisms'

/** Recordings — source: docs/ui/04-student-dashboard/Recording (2).png (shared view). */
export function StudentRecordingsPage() {
  return <RecordingsView drive={driveConnection} recordings={recordings} />
}
