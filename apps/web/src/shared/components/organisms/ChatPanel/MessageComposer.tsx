import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button, Input } from '../../atoms'

const composerSchema = z.object({ body: z.string().trim().min(1).max(2000) })
type ComposerForm = z.infer<typeof composerSchema>

/** Message box + Send (react-hook-form). Empty messages are ignored. */
export function MessageComposer({ onSend }: { onSend: (body: string) => void }) {
  const { t } = useTranslation()
  const { register, handleSubmit, reset } = useForm<ComposerForm>({
    resolver: zodResolver(composerSchema),
    defaultValues: { body: '' },
  })

  const submit = handleSubmit(({ body }) => {
    onSend(body)
    reset()
  })

  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-line-subtle p-3">
      <Input
        aria-label={t('chat.placeholder')}
        placeholder={t('chat.placeholder')}
        autoComplete="off"
        className="border-line-soft bg-surface-tint text-body-2 placeholder:text-fg-slate"
        {...register('body')}
      />
      <Button type="submit" size="md" className="h-12 px-4 text-body-1">
        {t('chat.send')}
      </Button>
    </form>
  )
}
