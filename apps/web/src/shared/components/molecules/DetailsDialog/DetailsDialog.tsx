import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { isolate } from '@/shared/utils/bidi'
import { AsyncContent, type AsyncContentProps } from '../AsyncContent'
import { Modal } from '../Modal'

export interface DetailsDialogProps extends Omit<AsyncContentProps, 'skeleton'> {
  title: string
  /** The time zone of the times inside. */
  timeZone: string
  onClose: () => void
  children: ReactNode
}

/** Read-only details of one item, loaded when it opens: mount it only while it is open. */
export function DetailsDialog({ title, timeZone, onClose, ...content }: DetailsDialogProps) {
  const { t } = useTranslation()
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={t('common.timesIn', { zone: isolate(timeZone) })}
      footer={
        <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      <AsyncContent {...content} />
    </Modal>
  )
}
