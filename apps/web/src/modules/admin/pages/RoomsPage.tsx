import { Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button, Select } from '@/shared/components/atoms'
import { Alert, AsyncContent, ConfirmDialog, PageHeader } from '@/shared/components/molecules'
import { roomVisual } from '@/shared/utils/roomVisual'
import type { OfficeRoomSetting, OfficeSettings, OfficeTemplate } from '../api/office.api'
import { NewRoomDialog } from '../components/NewRoomDialog'
import { RoomCard } from '../components/RoomCard'
import { RoomRulesDialog } from '../components/RoomRulesDialog'
import { useOffice } from '../hooks/useOffice'
import type { Room, RoomRules } from '../types/admin.types'
import { accessFromRules, rulesFor } from '../utils/rooms'

/** Every area of a template becomes a room, as designed. */
const roomsOf = (template: OfficeTemplate): OfficeRoomSetting[] =>
  template.areas.map((area) => ({ area: area.id, name: area.name, access: area.access }))

const toCard = (room: OfficeRoomSetting): Room => ({
  id: room.area,
  name: room.name,
  access: room.access,
  rules: { ...rulesFor(room.access), ...room.rules } as RoomRules,
  // TODO(realtime): who is inside comes from the world server's presence.
  inside: [],
})

/**
 * Rooms — source: docs/ui/02-admin-dashboard/Rooms(-1,-2).png. The organization's office layout:
 * a template, and a room (name, access) per area. Saved through the API; the world server applies
 * it live to the office (docs/api/world-contract.md).
 */
export function RoomsPage() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const { templates, settings, save } = useOffice()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [nextTemplate, setNextTemplate] = useState<OfficeTemplate | null>(null)

  const office = settings.data
  const template = templates.data?.find((item) => item.id === office?.template)
  const onEditRules = useCallback((room: Room) => setEditing(room), [])

  const rooms = useMemo(() => {
    if (!office || !template) return []
    const order = template.areas.map((area) => area.id)
    return [...office.rooms].sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area))
  }, [office, template])

  const freeAreas = useMemo(
    () => template?.areas.filter((area) => !rooms.some((room) => room.area === area.id)) ?? [],
    [template, rooms],
  )

  const update = (change: (current: OfficeSettings) => OfficeSettings) => {
    if (office) save.mutate(change(office))
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.rooms')}
        subtitle={t('admin.rooms.subtitle', { name: organization?.name ?? '' })}
        actions={
          <Button className="px-4" disabled={!freeAreas.length} onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            {t('admin.rooms.new')}
          </Button>
        }
      />

      <AsyncContent
        isPending={templates.isPending || settings.isPending}
        isError={templates.isError || settings.isError}
        onRetry={() => {
          void templates.refetch()
          void settings.refetch()
        }}
        loadingLabel={t('admin.rooms.loading')}
        errorMessage={(settings.error ?? templates.error)?.message ?? t('admin.rooms.loadFailed')}
      >
        <section className="flex flex-wrap items-end gap-4 rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
          <div className="w-60">
            <label htmlFor="office-layout" className="mb-2 block text-body-3 text-fg-slate">
              {t('admin.rooms.layout')}
            </label>
            <Select
              id="office-layout"
              value={office?.template ?? ''}
              onValueChange={(id) =>
                setNextTemplate(templates.data?.find((item) => item.id === id) ?? null)
              }
              options={(templates.data ?? []).map((item) => ({ value: item.id, label: item.name }))}
            />
          </div>
          <p className="min-w-60 flex-1 text-body-2 text-fg-slate">
            {template?.description} {t('admin.rooms.areasFree', { count: freeAreas.length })}
          </p>
        </section>

        {save.isError && <Alert tone="error">{save.error.message}</Alert>}

        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room, index) => (
            <li key={room.area}>
              <RoomCard room={toCard(room)} visual={roomVisual(index)} onEditRules={onEditRules} />
            </li>
          ))}
        </ul>
      </AsyncContent>

      <NewRoomDialog
        open={creating}
        onOpenChange={setCreating}
        areas={freeAreas}
        onCreate={({ area, name, access }) =>
          update((current) => ({ ...current, rooms: [...current.rooms, { area, name, access }] }))
        }
      />

      {editing && (
        <RoomRulesDialog
          key={editing.id}
          room={editing}
          onClose={() => setEditing(null)}
          onSave={({ name, rules }) => {
            update((current) => ({
              ...current,
              rooms: current.rooms.map((room) =>
                room.area === editing.id
                  ? {
                      ...room,
                      name,
                      rules: { ...rules },
                      access: accessFromRules(rules, room.access),
                    }
                  : room,
              ),
            }))
            setEditing(null)
          }}
          onRemove={() => {
            update((current) => ({
              ...current,
              rooms: current.rooms.filter((room) => room.area !== editing.id),
            }))
            setEditing(null)
          }}
        />
      )}

      <ConfirmDialog
        open={!!nextTemplate}
        onOpenChange={(open) => !open && setNextTemplate(null)}
        title={t('admin.rooms.changeLayout.title', { name: nextTemplate?.name ?? '' })}
        description={t('admin.rooms.changeLayout.description')}
        confirmLabel={t('admin.rooms.changeLayout.confirm')}
        onConfirm={() => {
          if (nextTemplate)
            update(() => ({ template: nextTemplate.id, rooms: roomsOf(nextTemplate) }))
          setNextTemplate(null)
        }}
      />
    </div>
  )
}
