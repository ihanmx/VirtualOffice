import { useSession } from '@/modules/auth'
import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'

/** Messages — source: docs/ui/04-student-dashboard/Message (2).png (shared view). */
export function StudentMessagesPage() {
  const { user } = useSession()
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={user?.name ?? ''}
    />
  )
}
