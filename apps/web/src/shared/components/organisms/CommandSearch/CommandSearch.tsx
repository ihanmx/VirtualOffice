import { Command } from 'cmdk'
import { Search } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'

export interface CommandSearchItem {
  id: string
  label: string
  /** Shown on the right, e.g. a role or phone. */
  hint?: string
  icon?: ReactNode
  /** Extra words that should find this item (e.g. a phone number). */
  keywords?: string[]
  onSelect: () => void
}

export interface CommandSearchGroup {
  heading: string
  items: CommandSearchItem[]
}

export interface CommandSearchProps {
  groups: CommandSearchGroup[]
  /** Text of the top-bar button and the search box. */
  placeholder: string
  className?: string
}

/** Plain "contains" on the label and keywords (not cmdk's fuzzy score, which also reads ids). */
const matches = (_value: string, search: string, keywords: string[] = []) =>
  keywords.join(' ').toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/**
 * "Jump to" search (cmdk): a top-bar button that opens a dialog listing the given groups,
 * filtered as you type. Opens with ⌘K / Ctrl+K; arrows, Enter and Esc work inside.
 */
export function CommandSearch({ groups, placeholder, className }: CommandSearchProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const select = (item: CommandSearchItem) => {
    setOpen(false)
    item.onSelect()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'flex h-10 cursor-pointer items-center gap-2 rounded-12 border border-line-strong bg-surface px-3 text-start focus-visible:border-line-focused focus-visible:ring-1 focus-visible:ring-line-focused focus-visible:outline-none',
          className,
        )}
      >
        <Search aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
        <span className="min-w-0 flex-1 truncate text-body-3 text-fg-muted">{placeholder}</span>
        <kbd className="rounded-4 border border-line-subtle px-1.5 font-sans text-body-4 text-fg-slate">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-fg-default/40" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed top-[15dvh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-140 -translate-x-1/2 overflow-hidden rounded-16 border border-line-strong bg-surface shadow-xl focus:outline-none"
          >
            <Dialog.Title className="sr-only">{placeholder}</Dialog.Title>
            <Command label={placeholder} filter={matches}>
              <div className="flex items-center gap-2 border-b border-line-subtle px-4">
                <Search aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
                <Command.Input
                  placeholder={placeholder}
                  className="h-12 min-w-0 flex-1 bg-transparent text-body-2 text-fg-default placeholder:text-fg-muted focus:outline-none"
                />
              </div>
              <Command.List className="max-h-[min(24rem,60dvh)] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-8 text-center text-body-2 text-fg-slate">
                  {t('commandSearch.empty')}
                </Command.Empty>
                {groups.map((group) =>
                  group.items.length === 0 ? null : (
                    <Command.Group
                      key={group.heading}
                      heading={group.heading}
                      className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-body-4 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-fg-slate"
                    >
                      {group.items.map((item) => (
                        <Command.Item
                          key={item.id}
                          value={`${group.heading}:${item.id}`}
                          keywords={[item.label, ...(item.keywords ?? [])]}
                          onSelect={() => select(item)}
                          className="flex cursor-pointer items-center gap-3 rounded-8 px-3 py-2 text-body-2 text-fg-default data-[selected=true]:bg-background-primary"
                        >
                          {item.icon && (
                            <span
                              aria-hidden="true"
                              className="flex shrink-0 text-fg-slate [&_svg]:size-4.5"
                            >
                              {item.icon}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.hint && (
                            <span className="shrink-0 text-body-4 text-fg-muted">{item.hint}</span>
                          )}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  ),
                )}
              </Command.List>
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
