import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { paths } from '@/app/router/paths'
import type { PlatformOrganization } from '../api/platform.api'

/** A notice for each company that registers while the platform admin has the app open. */
export function useNewRequestAlerts(pending: PlatformOrganization[] | undefined) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  /** Requests already known; null until the first list arrives (those are not "new"). */
  const known = useRef<Set<string> | null>(null)

  useEffect(() => {
    if (!pending) return
    const fresh = known.current ? pending.filter(({ id }) => !known.current?.has(id)) : []
    known.current = new Set([...(known.current ?? []), ...pending.map(({ id }) => id)])
    for (const { id, name } of fresh) {
      toast.info(t('platform.newRequest', { name }), {
        id: `request-${id}`,
        duration: 10_000,
        action: {
          label: t('platform.review'),
          onClick: () => void navigate(paths.platform.organizations),
        },
      })
    }
  }, [pending, navigate, t])
}
