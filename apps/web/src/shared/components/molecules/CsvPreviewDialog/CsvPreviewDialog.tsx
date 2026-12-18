import { Check, Copy, Download } from 'lucide-react'
import { ScrollArea } from 'radix-ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCopyToClipboard } from 'usehooks-ts'
import { downloadCsv } from '@/shared/utils/export'
import { Button } from '../../atoms'
import { Modal } from '../Modal'

export interface CsvPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  csv: string
  /** File name without extension; shows a Download button when set. */
  filename?: string
}

/** "CSV ready" dialog: shows the CSV, copies it to the clipboard or downloads it as a file. */
export function CsvPreviewDialog({ open, onOpenChange, csv, filename }: CsvPreviewDialogProps) {
  const { t } = useTranslation()
  const [, copy] = useCopyToClipboard()
  const [copied, setCopied] = useState(false)

  const close = (next: boolean) => {
    if (!next) setCopied(false)
    onOpenChange(next)
  }

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title={t('csv.title')}
      description={t('csv.description')}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            onClick={() => close(false)}
          >
            {t('common.close')}
          </Button>
          {filename && (
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              onClick={() => downloadCsv(csv, filename)}
            >
              <Download aria-hidden="true" />
              {t('csv.download')}
            </Button>
          )}
          <Button
            size="md"
            className="px-4"
            onClick={() => void copy(csv).then((ok) => setCopied(ok))}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? t('csv.copied') : t('csv.copy')}
          </Button>
        </>
      }
    >
      <ScrollArea.Root className="h-80 overflow-hidden rounded-16 bg-background">
        <ScrollArea.Viewport className="size-full p-6">
          <pre dir="ltr" className="font-sans text-body-3 whitespace-pre-wrap text-fg-default">
            {csv}
          </pre>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 p-0.5">
          <ScrollArea.Thumb className="flex-1 rounded-full bg-line-strong" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </Modal>
  )
}
