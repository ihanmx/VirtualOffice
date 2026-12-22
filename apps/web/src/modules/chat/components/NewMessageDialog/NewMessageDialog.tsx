import { useTranslation } from 'react-i18next'
import { Spinner } from '@/shared/components/atoms'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import { Alert, AsyncContent, Modal, PeopleList, PersonCell } from '@/shared/components/molecules'
import type { useStartConversation } from '../../hooks/useChat'

/** Someone you may write to. */
export interface ChatPerson {
  /** Membership id. */
  id: string
  name: string
  phone?: string
  /** i18n key of the role. */
  roleKey: string
}

/** What the chat page gives the dialog; each role adds the people it may write to. */
export interface NewMessageProps {
  start: ReturnType<typeof useStartConversation>
  onClose: () => void
}

export interface NewMessageDialogProps extends NewMessageProps {
  people: ChatPerson[]
  isPending: boolean
  error: Error | null
  onRetry: () => void
}

/** Choose one person to write to; the conversation opens. Mount only while open. */
export function NewMessageDialog({
  start,
  onClose,
  people,
  isPending,
  error,
  onRetry,
}: NewMessageDialogProps) {
  const { t } = useTranslation()
  return (
    <Modal
      open
      onOpenChange={(open) => !open && !start.isPending && onClose()}
      title={t('chat.newMessage')}
      description={t('chat.newMessageHint')}
      className="max-w-120"
    >
      <AsyncContent
        isPending={isPending}
        isError={!!error}
        onRetry={onRetry}
        loadingLabel={t('chat.loadingPeople')}
        errorMessage={error?.message ?? ''}
      >
        <div className="flex flex-col gap-4">
          {start.error && <Alert tone="error">{start.error.message}</Alert>}
          <PeopleList
            id="new-message-search"
            people={people}
            searchLabel={t(people.some((p) => p.phone) ? 'common.searchPeople' : 'chat.searchName')}
            emptyText={t('chat.noPeople')}
          >
            {(person) => (
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between gap-3 text-start text-body-3 text-fg-default disabled:cursor-default"
                disabled={start.isPending}
                onClick={() => start.mutate(person, { onSuccess: onClose })}
              >
                <PersonCell
                  name={person.name}
                  tone={avatarToneFor(person.name)}
                  subtitle={t(person.roleKey)}
                />
                {start.isPending && start.variables.id === person.id && (
                  <Spinner size="sm" label={t('chat.opening')} />
                )}
              </button>
            )}
          </PeopleList>
        </div>
      </AsyncContent>
    </Modal>
  )
}
