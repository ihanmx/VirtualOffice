import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChatPanel } from '@/shared/components/organisms'
import type { ChatMessage } from '@/shared/types/chat'
import { adminMock } from '../utils/admin.mock'
import { chatConversations, chatMessages } from '../utils/chat.mock'

/**
 * Messages — source: docs/ui/02-admin-dashboard/Message.png.
 * UI only: sending adds the message locally; live chat comes with the realtime backend.
 */
export function MessagesPage() {
  const { t } = useTranslation()
  const [activeId, setActiveId] = useState(chatConversations[0]?.id ?? '')
  const [messages, setMessages] = useState(chatMessages)

  const send = (body: string) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      author: adminMock.user.name,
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
      <div>
        <h2 className="text-h4 font-bold text-fg-default lg:text-h3">{t('chat.title')}</h2>
        <p className="mt-2 text-body-1 text-fg-slate">{t('chat.subtitle')}</p>
      </div>
      <ChatPanel
        conversations={chatConversations}
        activeId={activeId}
        onSelect={setActiveId}
        messages={messages[activeId] ?? []}
        onSend={send}
      />
    </div>
  )
}
