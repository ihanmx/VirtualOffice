import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { PendingCard } from '@/shared/components/molecules'
import { useNow } from '@/shared/hooks/useNow'
import { formatRelativeTime } from '@/shared/utils/relativeTime'
import type { ContactMessage } from '../../api/messages.api'
import { Detail } from '../Detail'
import { PhoneLink } from '../PhoneLink'

export interface ContactMessageCardProps {
  message: ContactMessage
  saving: boolean
  onSetHandled: (handled: boolean) => void
}

/** One website message: who wrote, how to answer, and whether it was handled. */
export function ContactMessageCard({ message, saving, onSetHandled }: ContactMessageCardProps) {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const { name, organization, email, phone, team_size, handled_at, created_at } = message
  const ago = (iso: string) => (
    <time dateTime={iso}>{formatRelativeTime(new Date(iso), now, i18n.language)}</time>
  )

  return (
    <PendingCard pending={saving ? 'saving' : undefined}>
      <div className="flex flex-col gap-5 p-5">
        <h3 className="text-h6 font-bold break-words text-fg-default">{name || '—'}</h3>
        <p className="text-body-2 break-words whitespace-pre-line text-fg-default">
          {message.message}
        </p>
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <Detail label={t('auth.register.company')}>{organization}</Detail>
          <Detail label={t('platform.messages.email')}>
            {email && (
              <a href={`mailto:${email}`} className="text-fg-link hover:text-fg-link-hover">
                {email}
              </a>
            )}
          </Detail>
          <Detail label={t('auth.phone')}>{phone && <PhoneLink phone={phone} />}</Detail>
          <Detail label={t('platform.messages.teamSize')}>{team_size}</Detail>
          <Detail label={t(handled_at ? 'platform.messages.handled' : 'platform.messages.sent')}>
            {handled_at ? ago(handled_at) : created_at && ago(created_at)}
          </Detail>
        </dl>
        <Button
          variant={handled_at ? 'neutral' : 'gradient'}
          size="md"
          className={handled_at ? 'self-end border-line-strong px-6' : 'self-end px-6'}
          onClick={() => onSetHandled(!handled_at)}
        >
          {t(handled_at ? 'platform.messages.reopen' : 'platform.messages.markHandled')}
        </Button>
      </div>
    </PendingCard>
  )
}
