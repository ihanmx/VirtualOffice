import arLocale from '@fullcalendar/core/locales/ar'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useResizeObserver } from 'usehooks-ts'
import type { CalendarClosure, WeeklySession } from '@/shared/types/schedule'
import { Spinner } from '../../atoms'
import { cn } from '@/shared/utils/cn'
import { SESSION_COLORS } from '@/shared/utils/sessionColors'
import './week-calendar.css'

export interface WeekCalendarProps {
  sessions: WeeklySession[]
  closures?: CalendarClosure[]
  /** Visible hours, "HH:mm:ss". */
  dayStart?: string
  dayEnd?: string
  /** First day of the week: 6 = Saturday (Middle East work week). */
  firstDay?: number
  /** A day in the week to show (default: this week). */
  date?: Date
  /** "10 min grace" under each session (default true). */
  showGrace?: boolean
  /** Shade today's column (default false). */
  highlightToday?: boolean
  onSessionClick?: (id: string) => void
}

/** Weekly time grid (FullCalendar timeGridWeek) for recurring sessions; RTL/Arabic aware. */
export function WeekCalendar({
  sessions,
  closures = [],
  dayStart = '09:00:00',
  dayEnd = '22:00:00',
  firstDay = 6,
  date,
  showGrace = true,
  highlightToday = false,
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
  // FullCalendar reads initialDate once; move to a new week through its API.
  useEffect(() => {
    if (date) calendarRef.current?.getApi().gotoDate(date)
  }, [date])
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
        backgroundColor: SESSION_COLORS[session.color],
        textColor: 'var(--vo-white)',
        classNames: session.pending ? ['vo-event-pending'] : [],
        extendedProps: { graceMin: session.graceMin, pending: session.pending },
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
      className={cn(
        'vo-week-calendar rounded-24 border border-line-subtle bg-surface',
        highlightToday && 'vo-week-calendar--today',
        onSessionClick && 'vo-week-calendar--clickable',
      )}
    >
      <FullCalendar
        ref={calendarRef}
        plugins={[timeGridPlugin]}
        initialView="timeGridWeek"
        initialDate={date}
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
              {info.event.extendedProps.pending ? (
                <span className="flex items-center gap-1 font-medium">
                  <Spinner size="sm" className="size-3" />
                  {t('schedule.saving')}
                </span>
              ) : (
                showGrace && (
                  <span className="opacity-80">
                    {t('schedule.grace', { count: info.event.extendedProps.graceMin as number })}
                  </span>
                )
              )}
            </span>
          )
        }
      />
    </div>
  )
}
