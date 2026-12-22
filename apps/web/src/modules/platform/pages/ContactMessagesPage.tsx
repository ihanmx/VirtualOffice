import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AsyncContent, EmptyPanel, LoadMore, PageHeader } from '@/shared/components/molecules'
import { MESSAGE_STATUSES, type MessageStatus } from '../api/messages.api'
import { ContactMessageCard } from '../components/ContactMessageCard'
import { StatusFilter } from '../components/StatusFilter'
import { useContactMessages, useSetMessageHandled } from '../hooks/useContactMessages'

/** Platform admin → messages sent with the website's contact form. */
export function ContactMessagesPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<MessageStatus>('open')
  const list = useContactMessages(status)
  const { setHandled, savingIds } = useSetMessageHandled()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('platform.nav.messages')} subtitle={t('platform.messages.subtitle')} />
      <StatusFilter
        statuses={MESSAGE_STATUSES}
        value={status}
        onChange={setStatus}
        labelOf={(value) => t(`platform.messages.status.${value}`)}
      />
      <AsyncContent
        isPending={list.isPending}
        isError={list.isError}
        onRetry={list.refetch}
        loadingLabel={t('platform.messages.loading')}
        errorMessage={list.error?.message ?? t('platform.messages.loadFailed')}
      >
        {list.items.length ? (
          <>
            <ul aria-label={t('platform.nav.messages')} className="flex flex-col gap-4">
              {list.items.map((message) => (
                <li key={message.id}>
                  <ContactMessageCard
                    message={message}
                    saving={savingIds.includes(message.id)}
                    onSetHandled={(handled) => setHandled({ id: message.id, handled })}
                  />
                </li>
              ))}
            </ul>
            <LoadMore {...list} />
          </>
        ) : (
          <EmptyPanel>{t(`platform.messages.empty.${status}`)}</EmptyPanel>
        )}
      </AsyncContent>
    </div>
  )
}
