import { CalendarPlus, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, buttonVariants, Input } from '@/shared/components/atoms'
import { ConfirmDialog, FormField, Modal } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import { useCalendarFeed } from '../../hooks/useCalendarFeed'
import { calendarLinks } from '../../utils/calendarLinks'

const outline = 'border-line-strong px-4 text-body-1 text-fg-slate'

/**
 * "Add to calendar" (SRS FR-VO-10): subscribe Google / Outlook / Apple Calendar to the user's
 * private feed of scheduled sessions, or download it as an .ics file.
 */
export function AddToCalendar() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [copied, setCopied] = useState(false)
  const { feed, reset, download, calendarName } = useCalendarFeed(open)
  const url = feed.data?.url
  const links = url ? calendarLinks(url, calendarName) : null

  const copy = () => {
    if (!url) return
    void navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2_000)
    })
  }

  return (
    <>
      <Button variant="neutral" size="md" className={outline} onClick={() => setOpen(true)}>
        <CalendarPlus aria-hidden="true" className="size-4" />
        {t('calendar.add')}
      </Button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title={t('calendar.title')}
        description={t('calendar.description')}
        footer={
          <>
            <Button
              variant="neutral"
              size="md"
              className="me-auto border-error px-4 text-fg-error"
              disabled={!url || reset.isPending}
              onClick={() => setConfirmReset(true)}
            >
              {t('calendar.reset')}
            </Button>
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              onClick={() => setOpen(false)}
            >
              {t('common.close')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <FormField id="calendar-url" label={t('calendar.link')} hint={t('calendar.private')}>
            <div className="flex gap-2">
              <Input
                id="calendar-url"
                readOnly
                value={url ?? t('calendar.loading')}
                onFocus={(event) => event.target.select()}
              />
              <Button
                variant="neutral"
                size="md"
                className={outline}
                disabled={!url}
                onClick={copy}
                aria-live="polite"
              >
                {copied ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
                {t(copied ? 'calendar.copied' : 'calendar.copy')}
              </Button>
            </div>
          </FormField>

          {feed.isError && <p className="text-body-3 text-fg-error">{t('calendar.error')}</p>}

          {links && url && (
            <div className="flex flex-wrap gap-2">
              {(['google', 'outlook', 'apple'] as const).map((app) => (
                <a
                  key={app}
                  href={links[app]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: 'neutral', size: 'md' }), outline)}
                >
                  {t(`calendar.apps.${app}`)}
                </a>
              ))}
              <Button
                variant="neutral"
                size="md"
                className={outline}
                disabled={download.isPending}
                onClick={() => download.mutate(url)}
              >
                {t('calendar.download')}
              </Button>
            </div>
          )}
          <p className="text-body-3 text-fg-slate">{t('calendar.refreshNote')}</p>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        tone="danger"
        title={t('calendar.resetDialog.title')}
        description={t('calendar.resetDialog.description')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('calendar.reset')}
        onConfirm={() => reset.mutate()}
      />
    </>
  )
}
