import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '@/shared/components/atoms'
import { FormField, Modal, SwitchRow } from '@/shared/components/molecules'
import type { Room, RoomRules } from '../../types/admin.types'
import { ROOM_RULE_KEYS } from '../../utils/rooms'

export interface RoomRulesDialogProps {
  room: Room
  onClose: () => void
  onSave: (changes: { name: string; rules: RoomRules }) => void
  /** Turns the room's area back into open floor. */
  onRemove: () => void
}

/** Edit a room: name, who can enter and what they can use, or remove it. Mount per room. */
export function RoomRulesDialog({ room, onClose, onSave, onRemove }: RoomRulesDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(room.name)
  const [rules, setRules] = useState(room.rules)
  const trimmed = name.trim()
  const nameError =
    trimmed.length < 2
      ? t('admin.rooms.errors.name')
      : trimmed.length > 40
        ? t('admin.rooms.errors.nameLong')
        : undefined

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={room.name}
      description={t('admin.rooms.rulesDescription')}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="me-auto border-error px-4 text-fg-error"
            onClick={onRemove}
          >
            {t('admin.rooms.remove')}
          </Button>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            size="md"
            className="px-4"
            disabled={!!nameError}
            onClick={() => onSave({ name: trimmed, rules })}
          >
            {t('admin.rooms.saveRules')}
          </Button>
        </>
      }
    >
      <FormField id="room-name" label={t('admin.rooms.name')} error={nameError}>
        <Input
          id="room-name"
          value={name}
          maxLength={40}
          aria-invalid={!!nameError}
          onChange={(event) => setName(event.target.value)}
        />
      </FormField>
      <ul className="mt-2 flex flex-col">
        {ROOM_RULE_KEYS.map((key) => (
          <SwitchRow
            key={key}
            id={`room-rule-${key}`}
            label={t(`admin.rooms.ruleLabels.${key}`)}
            checked={rules[key]}
            onCheckedChange={(checked) => setRules((current) => ({ ...current, [key]: checked }))}
          />
        ))}
      </ul>
    </Modal>
  )
}
