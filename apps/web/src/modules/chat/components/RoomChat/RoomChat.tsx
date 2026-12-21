import { useTranslation } from 'react-i18next'
import { RoomChatPanel } from '@/shared/components/organisms'
import { useRoomChat } from '../../hooks/useChat'

/** The chat of the meeting room you're in; nothing in the open area. */
export function RoomChat({
  workspaceId,
  room,
}: {
  workspaceId: string | null
  room: { id: string; name: string }
}) {
  const { t } = useTranslation()
  const chat = useRoomChat(workspaceId, room.id)
  if (!chat.available) return null
  return (
    <RoomChatPanel
      title={t('office.roomChat', { room: room.name })}
      messages={chat.messages}
      onSend={chat.send}
      error={chat.error}
    />
  )
}
