import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { ConfirmDialog } from '@/shared/components/molecules'

export interface DangerZoneCardProps {
  onDeleteOldData: () => void
}

/** Red-bordered card for irreversible actions; each one asks for confirmation first. */
export function DangerZoneCard({ onDeleteOldData }: DangerZoneCardProps) {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)

  return (
    <section
      aria-labelledby="danger-zone-title"
      className="rounded-24 border border-error bg-surface p-4 sm:p-6"
    >
      <h2 id="danger-zone-title" className="text-body-1 font-bold text-fg-default">
        {t('admin.preferences.dangerZone')}
      </h2>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-body-2 text-fg-default">{t('admin.preferences.deleteOldData')}</p>
          <p className="mt-1 text-body-2 text-fg-slate">
            {t('admin.preferences.deleteOldDataHint')}
          </p>
        </div>
        <Button
          variant="neutral"
          size="md"
          className="border-line-strong px-4 text-body-1 text-fg-slate"
          onClick={() => setConfirming(true)}
        >
          {t('admin.preferences.deleteData')}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        tone="danger"
        title={t('admin.preferences.deleteDialog.title')}
        description={t('admin.preferences.deleteOldDataHint')}
        confirmLabel={t('admin.preferences.deleteData')}
        onConfirm={onDeleteOldData}
      />
    </section>
  )
}
