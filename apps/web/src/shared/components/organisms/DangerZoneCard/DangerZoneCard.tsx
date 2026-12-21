import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms'
import { ConfirmDialog } from '../../molecules'

export interface DangerZoneCardProps {
  onDeleteOldData: () => void
  /** The deletion is running (spinner on the button). */
  deleting?: boolean
}

/** Red-bordered card for irreversible actions; each one asks for confirmation first. */
export function DangerZoneCard({ onDeleteOldData, deleting }: DangerZoneCardProps) {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)

  return (
    <section
      aria-labelledby="danger-zone-title"
      className="rounded-24 border border-error bg-surface p-4 sm:p-6"
    >
      <h2 id="danger-zone-title" className="text-body-1 font-bold text-fg-default">
        {t('preferences.dangerZone')}
      </h2>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-body-2 text-fg-default">{t('preferences.deleteOldData')}</p>
          <p className="mt-1 text-body-2 text-fg-slate">{t('preferences.deleteOldDataHint')}</p>
        </div>
        <Button
          variant="neutral"
          size="md"
          className="border-line-strong px-4 text-fg-slate"
          loading={deleting}
          onClick={() => setConfirming(true)}
        >
          {t('preferences.deleteData')}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        tone="danger"
        title={t('preferences.deleteDialog.title')}
        description={t('preferences.deleteOldDataHint')}
        confirmLabel={t('preferences.deleteData')}
        onConfirm={onDeleteOldData}
      />
    </section>
  )
}
