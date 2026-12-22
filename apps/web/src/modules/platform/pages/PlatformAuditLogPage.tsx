import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AuditLogView } from '@/shared/components/organisms'
import { usePlatformAuditLog } from '../hooks/usePlatformAuditLog'

/** Platform admin → what was done on the whole platform. */
export function PlatformAuditLogPage() {
  const { t } = useTranslation()
  const [action, setAction] = useState<string>()
  const log = usePlatformAuditLog(action)

  return (
    <AuditLogView
      title={t('platform.nav.auditLog')}
      log={log}
      action={action}
      onActionChange={setAction}
    />
  )
}
