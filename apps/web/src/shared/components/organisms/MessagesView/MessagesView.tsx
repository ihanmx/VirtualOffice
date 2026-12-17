import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChatMessage, Conversation } from '@/shared/types/chat'
import { PageHeader } from '../../molecules'
import { ChatPanel } from '../ChatPanel'

export interface MessagesViewProps {
  conversations: Conversation[]
  /** Messages per conversation id. */
  initialMessages: Record<string, ChatMessage[]>
  /** Name shown on messages you send. */
  author: string
}

/**
 * Messages page body, the same for every role: channels, direct messages and the open conversation.
 * UI only: sending adds the message locally; live chat comes with the realtime backend.
 */
export function MessagesView({ conversations, initialMessages, author }: MessagesViewProps) {
  const { t } = useTranslation()
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? '')
  const [messages, setMessages] = useState(initialMessages)

  // TODO(realtime): send through the chat channel instead of local state.
  const send = (body: string) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      author,
      sentAt: new Date(),
      body,
      mine: true,
    }
    setMessages((current) => ({
      ...current,
      [activeId]: [...(current[activeId] ?? []), message],
    }))
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('chat.title')} subtitle={t('chat.subtitle')} />
      <ChatPanel
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        messages={messages[activeId] ?? []}
        onSend={send}
      />
    </div>
  )
}
