import { Hammer } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/** Placeholder for dashboard pages whose UI is not built yet. */
export function ComingSoon() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-24 border border-dashed border-line-strong bg-surface p-10 text-center">
      <Hammer aria-hidden="true" className="size-8 text-fg-muted" />
      <p className="text-h6 font-bold text-fg-default">{t('common.comingSoon')}</p>
      <p className="max-w-100 text-body-2 text-fg-slate">{t('common.comingSoonBody')}</p>
    </div>
  )
}
