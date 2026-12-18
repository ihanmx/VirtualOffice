import { useSession } from '@/modules/auth'
import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'

/** Messages — source: docs/ui/02-admin-dashboard/Message.png (shared view). */
export function MessagesPage() {
  const { user } = useSession()
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={user?.name ?? ''}
    />
  )
}
