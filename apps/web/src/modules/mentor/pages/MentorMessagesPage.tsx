import { chatConversations, chatMessages } from '@/mocks/chat.mock'
import { MessagesView } from '@/shared/components/organisms'
import { mentorMock } from '../utils/mentor.mock'

/** Messages — source: docs/ui/03-mentor-dashboard/Message (1).png (shared view). */
export function MentorMessagesPage() {
  return (
    <MessagesView
      conversations={chatConversations}
      initialMessages={chatMessages}
      author={mentorMock.user.name}
    />
  )
}
