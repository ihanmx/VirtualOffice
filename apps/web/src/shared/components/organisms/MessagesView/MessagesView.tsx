import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChatMessage, Conversation } from '@/shared/types/chat'
import { Alert, PageHeader } from '../../molecules'
import { ChatPanel } from '../ChatPanel'

export interface MessagesViewProps {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  /** Messages of the open conversation, oldest first. */
  messages: ChatMessage[]
  onSend: (body: string) => void
  /** Last send error, if any. */
  error?: string
  /** Buttons beside the title (New message). */
  actions?: ReactNode
}

/** Messages page body, the same for every role: channels, direct messages and the open conversation. */
export function MessagesView({
  conversations,
  activeId,
  onSelect,
  messages,
  onSend,
  error,
  actions,
}: MessagesViewProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('chat.title')} subtitle={t('chat.subtitle')} actions={actions} />
      {error && <Alert tone="error">{error}</Alert>}
      <ChatPanel
        conversations={conversations}
        activeId={activeId}
        onSelect={onSelect}
        messages={messages}
        onSend={onSend}
      />
    </div>
  )
}
