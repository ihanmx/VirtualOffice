import { useTranslation } from 'react-i18next'
import type { Conversation } from '@/shared/types/chat'
import { cn } from '@/shared/utils/cn'
import { Avatar } from '../../atoms'

export interface ConversationListProps {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
}

/** Channels + direct messages list (left column of the chat). */
export function ConversationList({ conversations, activeId, onSelect }: ConversationListProps) {
  const { t } = useTranslation()
  const groups = [
    { kind: 'channel' as const, title: t('chat.channels') },
    { kind: 'direct' as const, title: t('chat.direct') },
  ]

  return (
    <nav aria-label={t('chat.conversations')} className="flex flex-col gap-4 p-4">
      {groups.map((group) => (
        <div key={group.kind}>
          <h2 className="px-2 text-body-3 text-fg-slate">{group.title}</h2>
          <ul className="mt-2 flex flex-col gap-1">
            {conversations
              .filter((conversation) => conversation.kind === group.kind)
              .map((conversation) => {
                const active = conversation.id === activeId
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      onClick={() => onSelect(conversation.id)}
                      className={cn(
                        'flex w-full cursor-pointer items-center gap-2.5 rounded-8 px-2.5 py-2 text-start text-body-3 transition-colors',
                        active
                          ? 'bg-background-primary font-semibold text-fg-default'
                          : conversation.kind === 'direct'
                            ? 'font-semibold text-fg-default hover:bg-background'
                            : 'text-fg-slate hover:bg-background',
                      )}
                    >
                      {conversation.kind === 'direct' ? (
                        <Avatar
                          name={conversation.name}
                          tone={conversation.tone}
                          size="sm"
                          className="size-7"
                        />
                      ) : (
                        <span aria-hidden="true" className="text-fg-muted">
                          #
                        </span>
                      )}
                      {conversation.name}
                    </button>
                  </li>
                )
              })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
