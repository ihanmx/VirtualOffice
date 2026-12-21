import { ChevronDown, Download, FileSpreadsheet, FileText } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useReactToPrint } from 'react-to-print'
import { useToday } from '@/shared/hooks/useToday'
import { cn } from '@/shared/utils/cn'
import { documentToCsv, exportFilename, type ExportDocument } from '@/shared/utils/export'
import { buttonVariants } from '../../atoms'
import { CsvPreviewDialog } from '../../molecules'
import { PrintableReport } from '../PrintableReport'

export interface ExportButtonProps<R> {
  document: ExportDocument<R>
  className?: string
}

/** A4 with margins; keep table header colours when printing. */
const PAGE_STYLE = `
  @page { size: A4; margin: 14mm; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  thead { display: table-header-group; }
`

const item =
  'flex cursor-pointer items-center gap-2.5 rounded-8 px-2.5 py-2 text-body-2 text-fg-default outline-none data-highlighted:bg-background'

/**
 * "Export" menu for any table: CSV (preview, copy, download) or PDF (print / save as PDF).
 * One ExportDocument feeds both (SRS §6.3: CSV in MVP, respecting role, time zone and data
 * minimisation — pages only pass the columns the role may see).
 */
export function ExportButton<R>({ document: doc, className }: ExportButtonProps<R>) {
  const { t } = useTranslation()
  const today = useToday()
  const [csvOpen, setCsvOpen] = useState(false)
  const [generatedAt, setGeneratedAt] = useState(today)
  const printRef = useRef<HTMLDivElement>(null)
  const filename = exportFilename(doc.filename, today)

  const csv = useMemo(() => (csvOpen ? documentToCsv(doc) : ''), [csvOpen, doc])

  const print = useReactToPrint({
    contentRef: printRef,
    documentTitle: filename,
    pageStyle: PAGE_STYLE,
  })

  const printPdf = () => {
    // Render the generation time first: react-to-print copies the content as it is now.
    flushSync(() => setGeneratedAt(new Date()))
    print()
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          className={cn(
            buttonVariants({ variant: 'neutral', size: 'md' }),
            'border-line-strong px-4 text-fg-slate',
            className,
          )}
        >
          <Download aria-hidden="true" />
          {t('export.button')}
          <ChevronDown aria-hidden="true" className="size-4" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={6}
            className="z-50 min-w-52 rounded-12 border border-line-strong bg-surface p-1 shadow-lg"
          >
            <DropdownMenu.Item className={item} onSelect={() => setCsvOpen(true)}>
              <FileSpreadsheet aria-hidden="true" className="size-4 text-fg-success" />
              {t('export.csv')}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={item} onSelect={printPdf}>
              <FileText aria-hidden="true" className="size-4 text-fg-error" />
              {t('export.pdf')}
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <CsvPreviewDialog open={csvOpen} onOpenChange={setCsvOpen} csv={csv} filename={filename} />

      {/* Only the inner element is printed; the wrapper keeps it off the screen. */}
      <div className="hidden">
        <PrintableReport ref={printRef} document={doc} generatedAt={generatedAt} />
      </div>
    </>
  )
}
