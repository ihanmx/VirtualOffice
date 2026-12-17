import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'
import { studentMock } from '../utils/student.mock'

/** Messages — source: docs/ui/04-student-dashboard/Message (2).png (shared view). */
export function StudentMessagesPage() {
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={studentMock.user.name}
    />
  )
}
