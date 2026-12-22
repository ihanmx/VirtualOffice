import { useTranslation } from 'react-i18next'
import { Alert } from '@/shared/components/molecules'
import { isolate } from '@/shared/utils/bidi'
import type { RoomProblem } from '../../types/world.types'

/** Why joining did not take you to the session's room. */
export function RoomNotice({ problem, room }: { problem: RoomProblem; room?: string }) {
  const { t } = useTranslation()
  return (
    <Alert tone="warning">{t(`world.room.${problem}`, { room: room ? isolate(room) : '' })}</Alert>
  )
}
