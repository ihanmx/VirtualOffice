import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'
import { adminMock } from '../utils/admin.mock'

/** Messages — source: docs/ui/02-admin-dashboard/Message.png (shared view). */
export function MessagesPage() {
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={adminMock.user.name}
    />
  )
}
