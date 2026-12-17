import { driveConnection, recordings } from '@/mocks/recordings.mock'
import { RecordingsView } from '@/shared/components/organisms'

/** Recordings — source: docs/ui/03-mentor-dashboard/Recording(-1) (1).png (shared view). */
export function MentorRecordingsPage() {
  return <RecordingsView drive={driveConnection} recordings={recordings} />
}
