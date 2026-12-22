import type { UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNow } from '@/shared/hooks/useNow'
import type { PagedList } from '@/shared/hooks/usePagedList'
import {
  supportAccessState,
  type SupportAccessDecision,
  type SupportAccessGrant,
  type SupportAccessState,
} from '@/shared/schema/supportAccess.schema'
import { Button } from '../../atoms'
import { AsyncContent, ConfirmDialog, EmptyPanel, LoadMore } from '../../molecules'
import { SupportAccessCard } from './SupportAccessCard'

const DECISIONS = {
  platform: { pending: ['withdraw'], running: ['end'] },
  organization: { pending: ['deny', 'approve'], running: ['revoke'] },
} satisfies Record<string, Partial<Record<SupportAccessState, SupportAccessDecision[]>>>

export interface SupportAccessRequestsProps {
  /** Who is looking: decides the card titles and what can be done. */
  view: keyof typeof DECISIONS
  list: PagedList<SupportAccessGrant>
  /** The dialog shows its progress and errors. */
  decide: UseMutationResult<unknown, Error, { id: string; decision: SupportAccessDecision }>
}

/** Support access requests with their history, and a confirmation for every decision. */
export function SupportAccessRequests({ view, list, decide }: SupportAccessRequestsProps) {
  const { t } = useTranslation()
  const now = useNow()
  const [asked, setAsked] = useState<{
    grant: SupportAccessGrant
    decision: SupportAccessDecision
  } | null>(null)
  const decisions: Partial<Record<SupportAccessState, SupportAccessDecision[]>> = DECISIONS[view]
  const close = () => {
    setAsked(null)
    decide.reset()
  }

  return (
    <>
      <AsyncContent
        isPending={list.isPending}
        isError={list.isError}
        onRetry={list.refetch}
        loadingLabel={t('supportAccess.loading')}
        errorMessage={list.error?.message ?? t('supportAccess.loadFailed')}
      >
        {list.items.length ? (
          <div className="flex flex-col gap-4">
            <ul aria-label={t('supportAccess.title')} className="flex flex-col gap-4">
              {list.items.map((grant) => {
                const state = supportAccessState(grant, now)
                return (
                  <li key={grant.id}>
                    <SupportAccessCard
                      grant={grant}
                      state={state}
                      view={view}
                      actions={decisions[state]?.map((decision) => (
                        <Button
                          key={decision}
                          size="md"
                          variant={decision === 'approve' ? 'gradient' : 'neutral'}
                          className={
                            decision === 'approve' ? 'px-6' : 'border-error px-6 text-fg-error'
                          }
                          onClick={() => setAsked({ grant, decision })}
                        >
                          {t(`supportAccess.${decision}.action`)}
                        </Button>
                      ))}
                    />
                  </li>
                )
              })}
            </ul>
            <LoadMore {...list} />
          </div>
        ) : (
          <EmptyPanel>{t(`supportAccess.empty.${view}`)}</EmptyPanel>
        )}
      </AsyncContent>

      {asked && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          closeOnConfirm={false}
          pending={decide.isPending}
          error={decide.error?.message}
          tone={asked.decision === 'approve' ? 'default' : 'danger'}
          title={t(`supportAccess.${asked.decision}.title`)}
          description={t(`supportAccess.${asked.decision}.description`, {
            count: asked.grant.hours,
          })}
          confirmLabel={t(`supportAccess.${asked.decision}.action`)}
          onConfirm={() =>
            decide.mutate({ id: asked.grant.id, decision: asked.decision }, { onSuccess: close })
          }
        />
      )}
    </>
  )
}
