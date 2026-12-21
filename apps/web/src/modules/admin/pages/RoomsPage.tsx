import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button, Select } from '@/shared/components/atoms'
import { AsyncContent, ConfirmDialog, PageHeader } from '@/shared/components/molecules'
import { roomVisual } from '@/shared/utils/roomVisual'
import { NewRoomDialog } from '../components/NewRoomDialog'
import { OfficeNameDialog } from '../components/OfficeNameDialog'
import { RoomCard } from '../components/RoomCard'
import { RoomRulesDialog } from '../components/RoomRulesDialog'
import { useOffice, useOfficeActions } from '../hooks/useOffice'
import type { Room } from '../types/admin.types'
import { freeAreas, rulesFor, toRoomCard, toRoomInput } from '../utils/rooms'

/**
 * Rooms — source: docs/ui/02-admin-dashboard/Rooms(-1,-2).png. The rooms of an office
 * (workspace): a rectangle on its map, privacy and use rules. Saved through the API; the world
 * server applies changes live to the office.
 */
export function RoomsPage() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const [chosen, setChosen] = useState<string>()
  const { offices, office, officeId, create, update, remove, pending } = useOffice(chosen)
  const officeActions = useOfficeActions()
  /** Office name dialog: a new office or renaming the chosen one. */
  const [naming, setNaming] = useState<'new' | 'rename' | null>(null)
  const [deletingOffice, setDeletingOffice] = useState(false)
  const officeName = offices.data?.find((item) => item.id === officeId)?.name ?? ''
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const onEditRules = useCallback((room: Room) => setEditing(room), [])

  const rooms = useMemo(() => office.data?.rooms ?? [], [office.data])
  const areas = useMemo(
    () => (office.data ? freeAreas(office.data.map, rooms) : []),
    [office.data, rooms],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.rooms')}
        subtitle={t('admin.rooms.subtitle', { name: organization?.name ?? '' })}
        actions={
          <Button
            size="md"
            className="px-4"
            disabled={!areas.length}
            onClick={() => setCreating(true)}
          >
            <Plus aria-hidden="true" />
            {t('admin.rooms.new')}
          </Button>
        }
      />

      <AsyncContent
        isPending={offices.isPending || (!!officeId && office.isPending)}
        isError={offices.isError || office.isError}
        onRetry={() => {
          void offices.refetch()
          void office.refetch()
        }}
        loadingLabel={t('admin.rooms.loading')}
        skeleton="cards"
        errorMessage={(office.error ?? offices.error)?.message ?? t('admin.rooms.loadFailed')}
      >
        <section className="flex flex-col gap-2 rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
          <label htmlFor="office-select" className="text-body-3 font-semibold text-fg-default">
            {t('admin.rooms.office')}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Select
              id="office-select"
              className="w-full sm:w-72"
              value={officeId ?? ''}
              onValueChange={setChosen}
              options={(offices.data ?? []).map((item) => ({ value: item.id, label: item.name }))}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4 text-fg-default"
                disabled={!officeId}
                onClick={() => setNaming('rename')}
              >
                <Pencil aria-hidden="true" />
                {t('admin.offices.renameShort')}
              </Button>
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4 text-error hover:bg-error-subtle hover:text-error"
                loading={officeActions.remove.isPending}
                disabled={!officeId}
                onClick={() => setDeletingOffice(true)}
              >
                <Trash2 aria-hidden="true" />
                {t('admin.offices.deleteShort')}
              </Button>
              <Button variant="outline" size="md" className="px-4" onClick={() => setNaming('new')}>
                <Plus aria-hidden="true" />
                {t('admin.offices.new')}
              </Button>
            </div>
          </div>
          <p className="text-body-4 text-fg-slate">
            {t('admin.rooms.areasFree', { count: areas.length })}
          </p>
        </section>

        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room, index) => (
            <li key={room.id}>
              <RoomCard
                room={toRoomCard(room)}
                visual={roomVisual(index)}
                onEditRules={onEditRules}
                officeId={officeId}
                pending={
                  pending.deleting.includes(room.id)
                    ? 'deleting'
                    : pending.saving.includes(room.id)
                      ? 'saving'
                      : undefined
                }
              />
            </li>
          ))}
          {/* New rooms appear at once, see-through, until the server has saved them. */}
          {pending.creating.map((input, index) => (
            <li key={`creating-${index}`}>
              <RoomCard
                room={toRoomCard({
                  id: `creating-${index}`,
                  name: input.name ?? '',
                  privacy: input.privacy ?? 'public',
                  bounds: input.bounds ?? { x: 0, y: 0, w: 0, h: 0 },
                  guests_allowed: !!input.guests_allowed,
                  microphone_allowed: !!input.microphone_allowed,
                  camera_allowed: !!input.camera_allowed,
                  screen_share_allowed: !!input.screen_share_allowed,
                  recording_allowed: !!input.recording_allowed,
                })}
                visual={roomVisual(rooms.length + index)}
                onEditRules={onEditRules}
                pending="creating"
              />
            </li>
          ))}
        </ul>
      </AsyncContent>

      <NewRoomDialog
        open={creating}
        onOpenChange={setCreating}
        areas={areas.map((area) => ({ id: area.id, name: t(`admin.rooms.areas.${area.id}`) }))}
        onCreate={({ area, name, access }) => {
          const bounds = areas.find((item) => item.id === area)?.bounds
          if (bounds) create.mutate({ name, bounds, ...toRoomInput(rulesFor(access)) })
        }}
      />

      {naming && (
        <OfficeNameDialog
          title={t(naming === 'new' ? 'admin.offices.new' : 'admin.offices.rename')}
          initialName={naming === 'rename' ? officeName : ''}
          onClose={() => setNaming(null)}
          onSave={(name) => {
            if (naming === 'new') {
              officeActions.create.mutate(name, { onSuccess: (created) => setChosen(created.id) })
            } else if (officeId) {
              officeActions.rename.mutate({ id: officeId, name })
            }
            setNaming(null)
          }}
        />
      )}

      <ConfirmDialog
        open={deletingOffice}
        onOpenChange={setDeletingOffice}
        tone="danger"
        title={t('admin.offices.deleteDialog.title', { name: officeName })}
        description={t('admin.offices.deleteDialog.description')}
        confirmLabel={t('admin.offices.delete')}
        onConfirm={() =>
          officeId &&
          officeActions.remove.mutate(officeId, { onSuccess: () => setChosen(undefined) })
        }
      />

      {editing && (
        <RoomRulesDialog
          key={editing.id}
          room={editing}
          onClose={() => setEditing(null)}
          onSave={({ name, rules }) => {
            update.mutate({ roomId: editing.id, room: { name, ...toRoomInput(rules) } })
            setEditing(null)
          }}
          onRemove={() => {
            remove.mutate(editing.id)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
