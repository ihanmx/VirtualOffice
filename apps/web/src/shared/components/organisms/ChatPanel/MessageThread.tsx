import { format } from 'date-fns'
import { ScrollArea } from 'radix-ui'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChatMessage } from '@/shared/types/chat'
import { cn } from '@/shared/utils/cn'
import { Avatar } from '../../atoms'

/** Message list (Radix ScrollArea), keeps the newest message in view. */
export function MessageThread({ messages }: { messages: ChatMessage[] }) {
  const { t } = useTranslation()
  const viewport = useRef<HTMLDivElement>(null)

  useEffect(() => {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight })
  }, [messages.length])

  return (
    <ScrollArea.Root className="min-h-0 flex-1 overflow-hidden">
      <ScrollArea.Viewport ref={viewport} className="size-full">
        <ol aria-label={t('chat.messages')} aria-live="polite" className="flex flex-col gap-4 p-5">
          {messages.map((message) =>
            message.mine ? (
              <li key={message.id} className="flex flex-col items-end gap-1">
                <p
                  className={cn(
                    'max-w-[75%] rounded-12 bg-brand-to px-3.5 py-2.5 text-body-2 text-white',
                    message.pending && 'opacity-60',
                  )}
                >
                  {message.body}
                </p>
                {message.pending && (
                  <span className="text-body-4 text-fg-slate">{t('chat.sending')}</span>
                )}
              </li>
            ) : (
              <li key={message.id} className="flex gap-2.5">
                <Avatar
                  name={message.author}
                  tone={message.tone}
                  size="sm"
                  className="mt-0.5 size-8"
                />
                <div className="min-w-0">
                  <p className="text-body-4 text-fg-default">
                    <time dateTime={message.sentAt.toISOString()}>
                      {format(message.sentAt, 'HH:mm')}
                    </time>
                    <span className="ms-1.5 font-semibold">{message.author}</span>
                  </p>
                  <p className="mt-2 inline-block rounded-12 border border-line-soft bg-surface-tint px-3.5 py-2.5 text-body-2 text-fg-default">
                    {message.body}
                  </p>
                </div>
              </li>
            ),
          )}
        </ol>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 p-0.5">
        <ScrollArea.Thumb className="flex-1 rounded-full bg-line-subtle" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}
