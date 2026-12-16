import arLocale from '@fullcalendar/core/locales/ar'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import { useMemo, useRef, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useResizeObserver } from 'usehooks-ts'
import type { CalendarClosure, SessionColor, WeeklySession } from '@/shared/types/schedule'
import './week-calendar.css'

const COLORS: Record<SessionColor, string> = {
  purple: 'var(--vo-brand-gradient-from)',
  blue: 'var(--vo-brand-gradient-to)',
  teal: 'var(--vo-secondary-500)',
  pink: 'var(--vo-event-pink)',
  amber: 'var(--vo-event-amber)',
}

export interface WeekCalendarProps {
  sessions: WeeklySession[]
  closures?: CalendarClosure[]
  /** Visible hours, "HH:mm:ss". */
  dayStart?: string
  dayEnd?: string
  /** First day of the week: 6 = Saturday (Middle East work week). */
  firstDay?: number
  onSessionClick?: (id: string) => void
}

/** Weekly time grid (FullCalendar timeGridWeek) for recurring sessions; RTL/Arabic aware. */
export function WeekCalendar({
  sessions,
  closures = [],
  dayStart = '09:00:00',
  dayEnd = '22:00:00',
  firstDay = 6,
  onSessionClick,
}: WeekCalendarProps) {
  const { t, i18n } = useTranslation()
  const arabic = i18n.language === 'ar'
  const containerRef = useRef<HTMLDivElement>(null)
  const calendarRef = useRef<FullCalendar>(null)
  // FullCalendar only re-measures on window resize; follow the container (sidebar, scrollbar, fonts).
  useResizeObserver({
    // usehooks-ts types predate React 19's nullable RefObject.
    ref: containerRef as RefObject<HTMLDivElement>,
    onResize: () => calendarRef.current?.getApi().updateSize(),
  })
  const fmt = useMemo(
    () => ({
      weekday: new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }),
      hour: new Intl.DateTimeFormat(i18n.language, { hour: 'numeric' }),
      time: new Intl.DateTimeFormat(i18n.language, { hour: 'numeric', minute: '2-digit' }),
    }),
    [i18n.language],
  )

  const events = useMemo(
    () => [
      ...sessions.map((session) => ({
        id: session.id,
        title: session.title,
        daysOfWeek: session.daysOfWeek,
        startTime: session.startTime,
        endTime: session.endTime,
        backgroundColor: COLORS[session.color],
        textColor: 'var(--vo-white)',
        extendedProps: { graceMin: session.graceMin },
      })),
      ...closures.map((closure) => ({
        id: closure.id,
        title: closure.title,
        daysOfWeek: closure.daysOfWeek,
        startTime: closure.startTime,
        endTime: closure.endTime,
        display: 'background' as const,
      })),
    ],
    [sessions, closures],
  )

  return (
    <div
      ref={containerRef}
      className="vo-week-calendar rounded-24 border border-line-subtle bg-surface"
    >
      <FullCalendar
        ref={calendarRef}
        plugins={[timeGridPlugin]}
        initialView="timeGridWeek"
        headerToolbar={false}
        firstDay={firstDay}
        allDaySlot={false}
        slotMinTime={dayStart}
        slotMaxTime={dayEnd}
        slotDuration="01:00:00"
        height="auto"
        locale={arabic ? arLocale : 'en'}
        direction={arabic ? 'rtl' : 'ltr'}
        dayHeaderContent={(arg) => `${fmt.weekday.format(arg.date)} ${arg.date.getDate()}`}
        slotLabelContent={(arg) => fmt.hour.format(arg.date)}
        events={events}
        eventClick={(info) => onSessionClick?.(info.event.id)}
        eventContent={(info) =>
          info.event.display === 'background' ? (
            <span className="text-body-3 text-fg-muted">{info.event.title}</span>
          ) : (
            <span className="flex flex-col gap-0.5 p-1.5 text-body-4">
              <span className="font-medium">{info.event.title}</span>
              <span>
                {info.event.start && fmt.time.format(info.event.start)} –{' '}
                {info.event.end && fmt.time.format(info.event.end)}
              </span>
              <span className="opacity-80">
                {t('schedule.grace', { count: info.event.extendedProps.graceMin as number })}
              </span>
            </span>
          )
        }
      />
    </div>
  )
}
