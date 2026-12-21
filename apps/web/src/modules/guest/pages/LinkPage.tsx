import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { OTP_LENGTH, OtpInput } from '@/modules/auth'
import { Button, buttonVariants, Input, Skeleton } from '@/shared/components/atoms'
import { Alert, FormField } from '@/shared/components/molecules'
import { useLink } from '../hooks/useLink'

/**
 * `/l/:token` — an access link from the backend (SRS §6): a guest enters with a name; an invitation
 * joins the organization (signed in, or with an SMS code and a new password); a private room link
 * opens the office; a passwordless link signs the member in.
 */
export function LinkPage() {
  const { t } = useTranslation()
  const { token = '' } = useParams()
  const { info, signedIn, accept, sendCode } = useLink(token)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')

  if (info.isPending) {
    return (
      <div role="status" aria-busy="true" className="flex flex-col gap-4 py-10">
        <span className="sr-only">{t('link.loading')}</span>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    )
  }
  if (info.isError) {
    return (
      <section>
        <h1 className="text-h4 font-bold text-fg-default">{t('link.invalidTitle')}</h1>
        <p className="mt-4 text-body-2 text-fg-muted">{t('link.invalid')}</p>
        <Link to={paths.home} className={buttonVariants({ fullWidth: true, className: 'mt-8' })}>
          {t('link.home')}
        </Link>
      </section>
    )
  }

  const link = info.data
  const organization = link.organization.name
  const signInFirst = (
    <Link
      to={paths.auth.signIn}
      state={{ from: `/l/${token}` }}
      className={buttonVariants({ fullWidth: true, className: 'mt-8' })}
    >
      {t('link.signIn')}
    </Link>
  )
  const error = (accept.error ?? sendCode.error)?.message

  let body
  if (link.type === 'guest') {
    body = (
      <form
        className="mt-6 flex flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (name.trim()) accept.mutate({ display_name: name.trim() })
        }}
      >
        <FormField id="guest-name" label={t('link.guest.name')}>
          <Input
            id="guest-name"
            maxLength={120}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </FormField>
        <Button
          type="submit"
          fullWidth
          className="mt-8"
          loading={accept.isPending}
          disabled={!name.trim()}
        >
          {t('link.guest.enter')}
        </Button>
      </form>
    )
  } else if (link.type === 'invite' && !signedIn) {
    body = !sendCode.isSuccess ? (
      <>
        <Button
          fullWidth
          className="mt-8"
          loading={sendCode.isPending}
          onClick={() => sendCode.mutate()}
        >
          {t('link.invite.sendCode')}
        </Button>
        <p className="mt-6 text-body-3 text-fg-muted">{t('link.invite.haveAccount')}</p>
        {signInFirst}
      </>
    ) : (
      <form
        className="mt-6 flex flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (code.length === OTP_LENGTH && password.length >= 8) accept.mutate({ code, password })
        }}
      >
        <p className="text-body-3 text-fg-muted">{t('link.invite.codeSent')}</p>
        <div className="mt-4 flex justify-center">
          <OtpInput value={code} onChange={setCode} length={OTP_LENGTH} autoFocus />
        </div>
        <FormField id="invite-password" label={t('link.invite.password')} className="mt-8">
          <Input
            id="invite-password"
            type="password"
            autoComplete="new-password"
            placeholder={t('link.invite.passwordHint')}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>
        <Button
          type="submit"
          fullWidth
          className="mt-8"
          loading={accept.isPending}
          disabled={code.length !== OTP_LENGTH || password.length < 8}
        >
          {t('link.invite.join')}
        </Button>
      </form>
    )
  } else if (link.type === 'private' && !signedIn) {
    body = signInFirst
  } else {
    // Signed-in invitation, private room, passwordless sign-in: one click.
    body = (
      <Button
        fullWidth
        className="mt-8"
        loading={accept.isPending}
        onClick={() => accept.mutate(undefined)}
      >
        {t(
          `link.${link.type === 'invite' ? 'invite.join' : link.type === 'private' ? 'private.open' : 'passwordless.signIn'}`,
        )}
      </Button>
    )
  }

  return (
    <section>
      <h1 className="text-h4 font-bold text-fg-default">
        {t(`link.title.${link.type}`, { defaultValue: organization, organization })}
      </h1>
      <p className="mt-4 text-body-2 text-fg-muted">
        {t(`link.subtitle.${link.type}`, {
          defaultValue: '',
          organization,
          room: link.room?.name ?? '',
          role: link.role ? t(`roles.${link.role === 'admin' ? 'org_admin' : link.role}`) : '',
        })}
      </p>
      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}
      {body}
    </section>
  )
}
