import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/services/api'
import { Button, Input } from '@/shared/components/atoms'
import { ActionRow, ConfirmDialog, FormField, Panel } from '@/shared/components/molecules'
import { useAccountData } from '../../hooks/useAccountData'

/** Your own data (every role): download a copy, or delete the account with your password. */
export function AccountDataPanel() {
  const { t } = useTranslation()
  const { download, remove, canDelete } = useAccountData()
  const [confirming, setConfirming] = useState(false)
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const failure = remove.error
  const refused = failure instanceof ApiError && failure.kind === 'validation'
  const passwordError =
    submitted && !password
      ? t('preferences.data.passwordRequired')
      : refused
        ? (failure.fieldError('password') ?? failure.message)
        : undefined
  const lastAdmin = failure instanceof ApiError && failure.status === 409

  const close = () => {
    setConfirming(false)
    setPassword('')
    setSubmitted(false)
    remove.reset()
  }
  const confirm = () => {
    setSubmitted(true)
    if (password && !remove.isPending) remove.mutate(password)
  }

  return (
    <Panel
      title={<span className="text-body-1">{t('preferences.data.title')}</span>}
      className="border-line-strong"
    >
      <ActionRow
        title={t('preferences.data.download')}
        description={t('preferences.data.downloadHint')}
        className="border-t border-line-subtle py-5"
      >
        <Button
          variant="neutral"
          size="md"
          className="border-line-strong px-4"
          loading={download.isPending}
          onClick={() => download.mutate()}
        >
          {t('preferences.data.downloadAction')}
        </Button>
      </ActionRow>
      {canDelete && (
        <ActionRow
          title={t('preferences.data.delete')}
          description={t('preferences.data.deleteHint')}
          className="border-t border-line-subtle pt-5"
        >
          <Button variant="danger" size="md" className="px-4" onClick={() => setConfirming(true)}>
            {t('preferences.data.delete')}
          </Button>
        </ActionRow>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => !open && close()}
        tone="danger"
        title={t('preferences.data.dialog.title')}
        description={t('preferences.data.dialog.description')}
        confirmLabel={t('preferences.data.dialog.confirm')}
        closeOnConfirm={false}
        pending={remove.isPending}
        error={lastAdmin ? t('preferences.data.lastAdmin') : refused ? undefined : failure?.message}
        onConfirm={confirm}
      >
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            confirm()
          }}
        >
          <FormField
            id="delete-account-password"
            label={t('preferences.account.password')}
            error={passwordError}
          >
            <Input
              id="delete-account-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!passwordError}
              aria-describedby="delete-account-password-message"
              disabled={remove.isPending}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
        </form>
      </ConfirmDialog>
    </Panel>
  )
}
