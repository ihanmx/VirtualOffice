import { formatDistanceToNow } from 'date-fns'
import { ar } from 'date-fns/locale'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '@/shared/components/atoms'
import {
  Alert,
  FormField,
  Modal,
  Panel,
  StatusBadge,
  SwitchRow,
} from '@/shared/components/molecules'
import type { DeviceDto } from '../../api/auth.api'
import { useAccountSecurity } from '../../hooks/useAccountSecurity'
import { deviceName } from '../../utils/devices'

/**
 * Your own account (every role): two-step verification (SMS code at sign-in) and the devices you're
 * signed in on, with sign-out per device or everywhere else.
 */
export function AccountSecurityPanel() {
  const { t, i18n } = useTranslation()
  const { twoFactorEnabled, twoFactorRequired, devices, signOutDevice, setTwoFactor } =
    useAccountSecurity()
  /** The 2FA value waiting for the password. */
  const [pending, setPending] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')

  const closeDialog = () => {
    setPending(null)
    setPassword('')
    setTwoFactor.reset()
  }
  const lastActive = (device: DeviceDto) =>
    device.last_active_at
      ? formatDistanceToNow(new Date(device.last_active_at), {
          addSuffix: true,
          locale: i18n.language === 'ar' ? ar : undefined,
        })
      : ''
  const others = (devices.data ?? []).filter((device) => !device.current)

  return (
    <Panel
      title={<span className="text-body-1">{t('preferences.account.title')}</span>}
      className="border-line-strong"
    >
      <ul className="border-t border-line-subtle">
        <SwitchRow
          id="pref-twoStep"
          label={t('preferences.twoStep')}
          description={
            twoFactorRequired
              ? t('preferences.account.required')
              : t('preferences.account.twoStepHint')
          }
          checked={twoFactorEnabled}
          disabled={twoFactorRequired && twoFactorEnabled}
          onCheckedChange={setPending}
        />
      </ul>

      <h3 className="mt-5 text-body-2 font-semibold text-fg-default">
        {t('preferences.account.devices')}
      </h3>
      {signOutDevice.isError && (
        <Alert tone="error" className="mt-3">
          {signOutDevice.error.message}
        </Alert>
      )}
      {devices.isError && (
        <Alert tone="error" className="mt-3">
          {devices.error.message}
        </Alert>
      )}
      <ul className="mt-2">
        {(devices.data ?? []).map((device) => (
          <li
            key={device.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="text-body-3 font-semibold text-fg-default">
                {deviceName(device.user_agent)}
              </p>
              <p className="text-body-4 text-fg-muted">
                {[device.ip_address, lastActive(device)].filter(Boolean).join(' · ')}
              </p>
            </div>
            {device.current ? (
              <StatusBadge tone="success">{t('preferences.account.thisDevice')}</StatusBadge>
            ) : (
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4"
                loading={signOutDevice.isPending && signOutDevice.variables === device.id}
                disabled={signOutDevice.isPending}
                onClick={() => signOutDevice.mutate(device.id)}
              >
                {t('preferences.account.signOut')}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 1 && (
        <Button
          variant="neutral"
          size="md"
          className="mt-3 border-line-strong px-4"
          loading={signOutDevice.isPending && signOutDevice.variables === undefined}
          disabled={signOutDevice.isPending}
          onClick={() => signOutDevice.mutate(undefined)}
        >
          {t('preferences.account.signOutOthers')}
        </Button>
      )}

      <Modal
        open={pending !== null}
        onOpenChange={(open) => !open && closeDialog()}
        title={t(pending ? 'preferences.account.turnOn' : 'preferences.account.turnOff')}
        description={t('preferences.account.confirmPassword')}
        footer={
          <>
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              onClick={closeDialog}
            >
              {t('common.cancel')}
            </Button>
            <Button
              size="md"
              className="px-4"
              type="submit"
              form="two-step"
              loading={setTwoFactor.isPending}
              disabled={!password}
            >
              {t('common.confirm')}
            </Button>
          </>
        }
      >
        <form
          id="two-step"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (pending === null || !password) return
            setTwoFactor.mutate({ enabled: pending, password }, { onSuccess: closeDialog })
          }}
        >
          <FormField
            id="two-step-password"
            label={t('preferences.account.password')}
            error={setTwoFactor.error?.message}
          >
            <Input
              id="two-step-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={setTwoFactor.isError}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
        </form>
      </Modal>
    </Panel>
  )
}
