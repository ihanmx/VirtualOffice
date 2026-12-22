/**
 * Recordings module public API: recording from the office (start/stop + notice), the recordings
 * list with Drive upload states, and the Google Drive connection (SRS §8).
 * Contract: docs/api/recordings-contract.md.
 */
export { RecordingNotice } from './components/RecordingNotice/RecordingNotice'
export { RecordingsPanel } from './components/RecordingsPanel/RecordingsPanel'
export { useOfficeRecording } from './hooks/useOfficeRecording'
export { useDriveFolder, useRecordingList } from './hooks/useRecordings'
export { recordingDtoSchema } from './schema/recordings.schema'
export { toRecording } from './utils/recordings.mappers'
