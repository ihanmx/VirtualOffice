import { useTranslation } from 'react-i18next'
import type { ChatMessage, Conversation } from '@/shared/types/chat'
import { cn } from '@/shared/utils/cn'
import { Select } from '../../atoms'
import { ConversationList } from './ConversationList'
import { MessageComposer } from './MessageComposer'
import { MessageThread } from './MessageThread'

const labelOf = (conversation: Conversation) =>
  conversation.kind === 'channel' ? `# ${conversation.name}` : conversation.name

export interface ChatPanelProps {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  messages: ChatMessage[]
  onSend: (body: string) => void
  className?: string
}

/**
 * Chat UI shared by every role (admin, mentor, student): conversation list, thread, composer.
 * Presentational — the page owns the data (mock today, live chat later).
 */
export function ChatPanel({
  conversations,
  activeId,
  onSelect,
  messages,
  onSend,
  className,
}: ChatPanelProps) {
  const { t } = useTranslation()
  const active = conversations.find((conversation) => conversation.id === activeId)

  return (
    <div
      className={cn(
        'grid h-185 overflow-hidden rounded-24 border border-line-soft bg-surface md:grid-cols-[260px_1fr]',
        className,
      )}
    >
      <div className="hidden overflow-y-auto md:block">
        <ConversationList conversations={conversations} activeId={activeId} onSelect={onSelect} />
      </div>
      <section
        aria-label={active?.name}
        className="flex min-h-0 flex-col md:border-s md:border-line-subtle"
      >
        <header className="border-b border-line-subtle px-5 py-4 text-body-2 font-semibold text-fg-default">
          <span className="hidden md:inline">{active && labelOf(active)}</span>
          {/* Small screens: the list is hidden, pick the conversation here. */}
          <Select
            aria-label={t('chat.conversations')}
            value={activeId}
            onValueChange={onSelect}
            options={conversations.map((conversation) => ({
              value: conversation.id,
              label: labelOf(conversation),
            }))}
            className="h-10 md:hidden"
          />
        </header>
        <MessageThread messages={messages} />
        <MessageComposer onSend={onSend} />
      </section>
    </div>
  )
}
