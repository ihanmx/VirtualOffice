import { SquarePen } from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { PageSkeleton } from '@/shared/components/molecules'
import { MessagesView } from '@/shared/components/organisms'
import { useChat } from '../../hooks/useChat'
import { MentorshipNewMessage, type NewMessageProps } from '../NewMessageDialog'

export interface ChatPageProps {
  /** Who this role may write to (default: your mentors or students). Mounted only while open. */
  NewMessage?: ComponentType<NewMessageProps>
}

/** The Messages page of every role: conversations, the open one, and starting a new one. */
export function ChatPage({ NewMessage = MentorshipNewMessage }: ChatPageProps) {
  const { t } = useTranslation()
  const chat = useChat()
  const [writing, setWriting] = useState(false)
  if (chat.loading) return <PageSkeleton header layout="chat" />

  return (
    <>
      <MessagesView
        conversations={chat.conversations}
        activeId={chat.activeId}
        onSelect={chat.setActiveId}
        messages={chat.messages}
        onSend={chat.send}
        error={chat.error?.message}
        actions={
          <Button
            size="md"
            className="px-4"
            onClick={() => {
              chat.start.reset()
              setWriting(true)
            }}
          >
            <SquarePen aria-hidden="true" />
            {t('chat.newMessage')}
          </Button>
        }
      />
      {writing && <NewMessage start={chat.start} onClose={() => setWriting(false)} />}
    </>
  )
}
