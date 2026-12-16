import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { PageHeader } from '@/shared/components/molecules'
import { roomVisual } from '@/shared/utils/roomVisual'
import { NewRoomDialog } from '../components/NewRoomDialog'
import { RoomCard } from '../components/RoomCard'
import { RoomRulesDialog } from '../components/RoomRulesDialog'
import type { Room, RoomAccess } from '../types/admin.types'
import { adminMock } from '../utils/admin.mock'
import { accessFromRules, rulesFor } from '../utils/rooms'
import { rooms as roomMock } from '../utils/rooms.mock'

/** Rooms — source: docs/ui/02-admin-dashboard/Rooms(-1,-2).png (mock data). */
export function RoomsPage() {
  const { t } = useTranslation()
  const [rooms, setRooms] = useState(roomMock)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)

  const onEditRules = useCallback((room: Room) => setEditing(room), [])

  // TODO(api): create the room; it is drawn on the office map afterwards.
  const create = ({ name, access }: { name: string; access: RoomAccess }) =>
    setRooms((current) => [
      ...current,
      { id: crypto.randomUUID(), name, access, rules: rulesFor(access), inside: [] },
    ])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.rooms')}
        subtitle={t('admin.rooms.subtitle', { name: adminMock.office.name })}
        actions={
          <Button className="px-4" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            {t('admin.rooms.new')}
          </Button>
        }
      />

      <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {rooms.map((room, index) => (
          <li key={room.id}>
            <RoomCard room={room} visual={roomVisual(index)} onEditRules={onEditRules} />
          </li>
        ))}
      </ul>

      <NewRoomDialog open={creating} onOpenChange={setCreating} onCreate={create} />
      {editing && (
        <RoomRulesDialog
          key={editing.id}
          room={editing}
          onClose={() => setEditing(null)}
          // TODO(api): save the room's access rules (enforced by the server).
          onSave={(rules) => {
            setRooms((current) =>
              current.map((r) =>
                r.id === editing.id ? { ...r, rules, access: accessFromRules(rules, r.access) } : r,
              ),
            )
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
