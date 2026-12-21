import type { ChatMessage } from '@/shared/types/chat'
import { cn } from '@/shared/utils/cn'
import { MessageComposer } from './MessageComposer'
import { MessageThread } from './MessageThread'

export interface RoomChatPanelProps {
  title: string
  messages: ChatMessage[]
  onSend: (body: string) => void
  /** Why sending failed, under the thread. */
  error?: string
  className?: string
}

/** The chat of the office room you're in (members and guests): thread and composer. */
export function RoomChatPanel({ title, messages, onSend, error, className }: RoomChatPanelProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'flex h-96 flex-col overflow-hidden rounded-24 border border-line-strong bg-surface',
        className,
      )}
    >
      <header className="border-b border-line-subtle px-5 py-4 text-body-2 font-semibold text-fg-default">
        {title}
      </header>
      <MessageThread messages={messages} />
      {error && (
        <p role="alert" className="px-5 text-body-4 text-fg-error">
          {error}
        </p>
      )}
      <MessageComposer onSend={onSend} />
    </section>
  )
}
