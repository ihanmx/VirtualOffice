import { Minus, Plus } from 'lucide-react'
import { Accordion } from 'radix-ui'
import { cn } from '@/shared/utils/cn'

export interface Faq {
  question: string
  answer: string
}

export interface FaqListProps {
  items: Faq[]
  /** Open the first answer at the start. */
  openFirst?: boolean
  className?: string
  itemClassName?: string
}

/** Questions that open to their answers (Radix Accordion), one at a time. */
export function FaqList({ items, openFirst = false, className, itemClassName }: FaqListProps) {
  return (
    <Accordion.Root
      type="single"
      collapsible
      defaultValue={openFirst ? items[0]?.question : undefined}
      className={cn('flex flex-col gap-3', className)}
    >
      {items.map((item) => (
        <Accordion.Item
          key={item.question}
          value={item.question}
          className={cn('group rounded-16 px-5 sm:px-6', itemClassName)}
        >
          <Accordion.Header>
            <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-start text-body-2 text-fg-default">
              {item.question}
              <Plus
                aria-hidden="true"
                className="size-4 shrink-0 text-fg-slate group-data-[state=open]:hidden"
              />
              <Minus
                aria-hidden="true"
                className="hidden size-4 shrink-0 text-fg-slate group-data-[state=open]:block"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="-mt-2 pb-5 text-body-2 text-fg-slate">
            {item.answer}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
