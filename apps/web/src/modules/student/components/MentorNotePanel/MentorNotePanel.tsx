import { useTranslation } from 'react-i18next'
import { Panel, PersonCell } from '@/shared/components/molecules'
import type { MentorNote } from '../../types/student.types'

/** "From your mentor": the latest note the mentor posted to the cohort. */
export function MentorNotePanel({ note }: { note: MentorNote }) {
  const { t, i18n } = useTranslation()
  const posted = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }).format(
    -note.postedHoursAgo,
    'hour',
  )

  return (
    <Panel
      title={<span className="text-body-1">{t('student.home.fromMentor')}</span>}
      className="border-line-strong"
    >
      <PersonCell name={note.author} tone={note.tone} size="md" subtitle={posted} />
      <p className="mt-3 text-body-1 text-fg-default">{note.body}</p>
    </Panel>
  )
}
