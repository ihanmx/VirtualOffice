import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { Modal, SwitchRow } from '@/shared/components/molecules'
import type { Room, RoomRules } from '../../types/admin.types'
import { ROOM_RULE_KEYS } from '../../utils/rooms'

export interface RoomRulesDialogProps {
  room: Room
  onClose: () => void
  onSave: (rules: RoomRules) => void
}

/** "Access rules": who can enter a room and what they can use. Mount per room (initial state). */
export function RoomRulesDialog({ room, onClose, onSave }: RoomRulesDialogProps) {
  const { t } = useTranslation()
  const [rules, setRules] = useState(room.rules)

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={room.name}
      description={t('admin.rooms.rulesDescription')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" onClick={() => onSave(rules)}>
            {t('admin.rooms.saveRules')}
          </Button>
        </>
      }
    >
      <ul className="-mt-4 flex flex-col">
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
