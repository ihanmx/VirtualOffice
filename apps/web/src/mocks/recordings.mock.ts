/**
 * MOCK DATA — the organization's recordings and Drive connection, the same for every role
 * (docs/ui/02-admin-dashboard and 03-mentor-dashboard "Recording"). TODO(api): GET /recordings.
 */
import type { DriveConnection, Recording } from '@/shared/types/recordings'

const MB = 1024 ** 2
const GB = 1024 ** 3
const DRIVE = 'https://drive.google.com/'

export const driveConnection: DriveConnection = {
  connected: true,
  account: 'ops@masar.academy',
  folder: 'Cirvo Recordings / Masar Bootcamp / 2026 / 12',
}

export const recordings: Recording[] = [
  {
    id: 'rec1',
    title: 'Frontend stand-up',
    date: '2026-12-01',
    host: 'Omar Haddad',
    durationMin: 48,
    sizeBytes: 612 * MB,
    upload: { state: 'uploaded' },
    driveUrl: DRIVE,
  },
  {
    id: 'rec2',
    title: 'Design critique',
    date: '2026-12-01',
    host: 'Laila Mansour',
    durationMin: 72,
    sizeBytes: 1.1 * GB,
    upload: { state: 'uploading', progress: 64 },
  },
  {
    id: 'rec3',
    title: 'Backend office hours',
    date: '2026-12-01',
    host: 'Hany Fathy',
    durationMin: 55,
    sizeBytes: 720 * MB,
    upload: { state: 'retrying', progress: 22, attempt: 2, maxAttempts: 5, retryInSec: 30 },
  },
  {
    id: 'rec4',
    title: 'Evening track Q&A',
    date: '2026-12-01',
    host: 'Omar Haddad',
    durationMin: 90,
    sizeBytes: 1.4 * GB,
    upload: { state: 'failed', errorKey: 'recordings.errors.driveFull' },
  },
  {
    id: 'rec5',
    title: 'UI/UX studio',
    date: '2026-12-01',
    host: 'Laila Mansour',
    durationMin: 125,
    sizeBytes: 2 * GB,
    upload: { state: 'uploaded' },
    driveUrl: DRIVE,
  },
  {
    id: 'rec6',
    title: 'Mentors meeting',
    date: '2026-12-01',
    host: 'Hany Fathy',
    durationMin: 25,
    sizeBytes: 310 * MB,
    upload: { state: 'queued' },
  },
]
