import { useChat } from '@/modules/chat'
import { MessagesView } from '@/shared/components/organisms'

/** Messages — source: docs/ui/04-student-dashboard/Message (2).png. */
export function StudentMessagesPage() {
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
