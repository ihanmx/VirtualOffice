import { ChatPage } from '@/modules/chat'
import { NewMessage } from '../components/NewMessage'

/** Messages — source: docs/ui/02-admin-dashboard/Message.png. */
export function MessagesPage() {
  return <ChatPage NewMessage={NewMessage} />
}
