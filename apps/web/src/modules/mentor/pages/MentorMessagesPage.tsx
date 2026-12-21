import { useChat } from '@/modules/chat'
import { MessagesView } from '@/shared/components/organisms'
import { PageSkeleton } from '@/shared/components/molecules'

/** Messages — source: docs/ui/03-mentor-dashboard/Message (1).png. */
export function MentorMessagesPage() {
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
