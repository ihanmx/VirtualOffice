import { useTranslation } from 'react-i18next'

/** Google Drive connection status shown at the bottom of the dashboard sidebar (hidden without a folder). */
export function DriveStatusCard({ folder }: { folder?: string }) {
  const { t } = useTranslation()
  if (!folder) return null
  return (
    <div className="rounded-12 border border-line-strong bg-background p-3.5">
      <p className="flex items-center gap-2 text-body-3 font-semibold text-fg-default">
        <span aria-hidden="true" className="size-2 rounded-full bg-success" />
        {t('dashboard.drive.connected')}
      </p>
      <p className="mt-2 text-body-4 text-fg-muted">{t('dashboard.drive.body', { folder })}</p>
    </div>
  )
}
