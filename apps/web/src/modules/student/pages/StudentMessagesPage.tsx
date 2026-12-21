import { useChat } from '@/modules/chat'
import { MessagesView } from '@/shared/components/organisms'
import { PageSkeleton } from '@/shared/components/molecules'

/** Messages — source: docs/ui/04-student-dashboard/Message (2).png. */
export function StudentMessagesPage() {
  const chat = useChat()
  if (chat.loading) return <PageSkeleton header layout="chat" />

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
