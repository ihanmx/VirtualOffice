import { useChat } from '@/modules/chat'
import { MessagesView } from '@/shared/components/organisms'

/** Messages — source: docs/ui/02-admin-dashboard/Message.png. */
export function MessagesPage() {
  const chat = useChat()
  return (
    <MessagesView
      conversations={chat.conversations}
      activeId={chat.activeId}
      onSelect={chat.setActiveId}
      messages={chat.messages}
      onSend={chat.send}
      error={chat.error?.message}
    />
  )
}
