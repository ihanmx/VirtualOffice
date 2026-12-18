import { useSession } from '@/modules/auth'
import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'

/** Messages — source: docs/ui/03-mentor-dashboard/Message (1).png (shared view). */
export function MentorMessagesPage() {
  const { user } = useSession()
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={user?.name ?? ''}
    />
  )
}
