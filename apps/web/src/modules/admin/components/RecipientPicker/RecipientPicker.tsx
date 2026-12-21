import { Command } from 'cmdk'
import { Check, Mail, Plus, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { fieldBaseClass } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { useMemberships } from '../../hooks/useMembers'
import { useReportRecipients } from '../../hooks/useReport'
import { isEmail, splitEmails } from '../../schema/emailSchedule.schema'

export interface RecipientPickerProps {
  id?: string
  value: string[]
  onChange: (emails: string[]) => void
  onBlur?: () => void
  invalid?: boolean
}

interface Option {
  key: string
  name: string
  email?: string
  detail: string
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** Plain "contains" match on the option's words (cmdk's default fuzzy match is too loose). */
const matches = (_value: string, search: string, keywords: string[] = []) =>
  keywords.join(' ').toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0

/**
 * Report email recipients: search members or earlier recipients and pick them, or type any
 * address (Enter, comma or leaving the field adds it). Picked addresses show as chips.
 */
export function RecipientPicker({ id, value, onChange, onBlur, invalid }: RecipientPickerProps) {
  const { t } = useTranslation()
  const members = useMemberships()
  const recipients = useReportRecipients()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { people, earlier } = useMemo(() => {
    const people: Option[] = (members.data ?? [])
      .filter((m) => m.status !== 'deactivated')
      .map((m) => ({
        key: m.id,
        name: m.user.name,
        email: m.user.email ?? undefined,
        detail: [m.user.email, t(`roles.${m.role}`)].filter(Boolean).join(' · '),
      }))
    const known = people.flatMap((p) => (p.email ? [p.email] : []))
    const earlier: Option[] = (recipients.data ?? [])
      .filter((r) => !known.some((email) => same(email, r.email)))
      .map((r) => ({ key: r.id, name: r.email, email: r.email, detail: '' }))
    return { people, earlier }
  }, [members.data, recipients.data, t])

  const nameOf = (email: string) =>
    people.find((p) => p.email && same(p.email, email))?.name ?? email
  const picked = (email: string) => value.some((v) => same(v, email))

  const add = (emails: string[]) => {
    const fresh = emails.filter((email, i) => !picked(email) && emails.indexOf(email) === i)
    if (fresh.length) onChange([...value, ...fresh])
  }
  const remove = (email: string) => onChange(value.filter((v) => !same(v, email)))
  const toggle = (email: string) => (picked(email) ? remove(email) : add([email]))

  const typed = query.trim()
  const typedIsNew = isEmail(typed) && !picked(typed)
  /** Add what was typed (if it's an address); true when it did. */
  const commitTyped = () => {
    const emails = splitEmails(query)
    if (!emails.length || !emails.every(isEmail)) return false
    add(emails)
    setQuery('')
    return true
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((event.key === ',' || event.key === ';' || event.key === ' ') && commitTyped()) {
      event.preventDefault()
    } else if (event.key === 'Backspace' && !query && value.length) {
      remove(value[value.length - 1]!)
    }
  }

  const item = (option: Option) => {
    const on = !!option.email && picked(option.email)
    return (
      <Command.Item
        key={option.key}
        value={option.key}
        keywords={[option.name, option.email ?? '', option.detail]}
        disabled={!option.email}
        onSelect={() => option.email && toggle(option.email)}
        className="flex cursor-pointer items-center gap-3 rounded-8 px-3 py-2 data-[disabled=true]:cursor-default data-[disabled=true]:opacity-60 data-[selected=true]:bg-surface-sunken"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-3 text-fg-default">{option.name}</span>
          {(option.detail || !option.email) && (
            <span className="block truncate text-body-4 text-fg-muted">
              {option.email ? option.detail : t('admin.reports.email.noEmail')}
            </span>
          )}
        </span>
        {on && <Check className="size-4 shrink-0 text-fg-link" aria-hidden />}
      </Command.Item>
    )
  }

  return (
    <Command filter={matches} loop className="contents">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Anchor asChild>
          <div
            ref={anchorRef}
            aria-invalid={invalid}
            onClick={() => inputRef.current?.focus()}
            className={cn(
              fieldBaseClass,
              'flex h-auto min-h-12 cursor-text flex-wrap items-center gap-2 px-3 py-2',
              'focus-within:border-line-focused focus-within:ring-1 focus-within:ring-line-focused',
            )}
          >
            {value.map((email) => (
              <span
                key={email}
                title={email}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface-sunken py-1 ps-3 pe-1 text-body-4 text-fg-default"
              >
                <span className="truncate">{nameOf(email)}</span>
                <button
                  type="button"
                  aria-label={t('admin.reports.email.removeRecipient', { name: nameOf(email) })}
                  onClick={(event) => {
                    event.stopPropagation()
                    remove(email)
                  }}
                  className="rounded-full p-0.5 text-fg-muted hover:bg-surface hover:text-fg-default"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </span>
            ))}
            <Command.Input
              ref={inputRef}
              id={id}
              value={query}
              onValueChange={(next) => {
                setQuery(next)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => {
                commitTyped()
                onBlur?.()
              }}
              onKeyDown={onKeyDown}
              onPaste={(event) => {
                const emails = splitEmails(event.clipboardData.getData('text'))
                if (emails.length > 1 && emails.every(isEmail)) {
                  event.preventDefault()
                  add(emails)
                }
              }}
              placeholder={value.length ? '' : t('admin.reports.email.recipientsPlaceholder')}
              aria-invalid={invalid}
              className="h-8 min-w-40 flex-1 bg-transparent text-body-3 text-fg-default outline-none placeholder:text-fg-muted"
            />
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onInteractOutside={(event) => {
              if (anchorRef.current?.contains(event.target as Node)) event.preventDefault()
            }}
            // Keep the focus in the input when an option is clicked.
            onMouseDown={(event) => event.preventDefault()}
            className="z-50 w-(--radix-popover-trigger-width) rounded-16 border border-line-subtle bg-surface p-2 shadow-lg"
          >
            <Command.List className="max-h-64 overflow-y-auto">
              {typedIsNew && (
                <Command.Item
                  forceMount
                  value={`add:${typed}`}
                  onSelect={commitTyped}
                  className="flex cursor-pointer items-center gap-3 rounded-8 px-3 py-2 text-body-3 text-fg-default data-[selected=true]:bg-surface-sunken"
                >
                  <Plus className="size-4 shrink-0 text-fg-muted" aria-hidden />
                  <span className="truncate">
                    {t('admin.reports.email.addAddress', { email: typed })}
                  </span>
                </Command.Item>
              )}
              {!typedIsNew && (
                <Command.Empty className="px-3 py-4 text-center text-body-4 text-fg-muted">
                  {members.isPending
                    ? t('admin.reports.email.loadingPeople')
                    : t('admin.reports.email.noMatches')}
                </Command.Empty>
              )}
              {people.length > 0 && (
                <Command.Group
                  heading={t('admin.reports.email.members')}
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-body-4 [&_[cmdk-group-heading]]:text-fg-muted"
                >
                  {people.map(item)}
                </Command.Group>
              )}
              {earlier.length > 0 && (
                <Command.Group
                  heading={t('admin.reports.email.earlier')}
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-body-4 [&_[cmdk-group-heading]]:text-fg-muted"
                >
                  {earlier.map(item)}
                </Command.Group>
              )}
            </Command.List>
            <p className="flex items-center gap-2 border-t border-line-subtle px-3 pt-2 pb-1 text-body-4 text-fg-muted">
              <Mail className="size-3.5 shrink-0" aria-hidden />
              {t('admin.reports.email.typeHint')}
            </p>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </Command>
  )
}
