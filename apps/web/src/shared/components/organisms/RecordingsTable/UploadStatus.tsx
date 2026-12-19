import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@/shared/components/atoms'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import type { RecordingUpload, UploadState } from '@/shared/types/recordings'

const TONES: Record<UploadState, StatusTone> = {
  recording: 'error',
  uploaded: 'success',
  uploading: 'info',
  retrying: 'warning',
  failed: 'error',
  queued: 'info',
}

/** Upload badge + progress / retry / failure detail for one recording. */
export function UploadStatus({ upload }: { upload: RecordingUpload }) {
  const { t } = useTranslation()
  const label = t(`recordings.upload.${upload.state}`)
  const inProgress = upload.state === 'uploading' || upload.state === 'retrying'

  return (
    <div className="flex max-w-60 flex-col items-start gap-1.5 whitespace-normal">
      <StatusBadge tone={TONES[upload.state]}>{label}</StatusBadge>
      {inProgress && (
        <ProgressBar value={upload.progress ?? 0} label={label} className="h-1 w-37" />
      )}
      {upload.state === 'uploading' && (
        <span className="text-body-3 text-fg-slate">{upload.progress ?? 0}%</span>
      )}
      {upload.state === 'retrying' && (
        <span className="text-body-3 text-fg-slate">
          {t('recordings.upload.attempt', {
            attempt: upload.attempt,
            max: upload.maxAttempts,
            seconds: upload.retryInSec,
          })}
        </span>
      )}
      {upload.state === 'failed' && upload.errorKey && (
        <span className="text-body-4 text-fg-error">{t(upload.errorKey)}</span>
      )}
      {upload.state === 'queued' && upload.errorKey && (
        <span className="text-body-3 text-fg-slate">{t(upload.errorKey)}</span>
      )}
    </div>
  )
}
