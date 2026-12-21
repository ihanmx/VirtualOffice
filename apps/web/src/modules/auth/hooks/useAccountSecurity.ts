import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { authApi, authKeys } from '../api/auth.api'
import { useSession } from './useSession'

/** Your own account: two-step verification and the devices you're signed in on. */
export function useAccountSecurity() {
  const queryClient = useQueryClient()
  const { user } = useSession()

  const devices = useQuery({ queryKey: authKeys.devices, queryFn: authApi.devices })
  const refreshDevices = () => void queryClient.invalidateQueries({ queryKey: authKeys.devices })

  const signOutDevice = useMutation({
    mutationFn: (id?: string) => authApi.signOutDevice(id),
    onSettled: refreshDevices,
    // The button spins and the panel shows any error.
    meta: { pending: false, success: 'feedback.account.signedOut', error: false },
  })
  const setTwoFactor = useMutation({
    mutationFn: authApi.setTwoFactor,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: authKeys.me }),
    // The dialog's button spins and its password field shows any error.
    meta: {
      pending: false,
      error: false,
      success: (_data, body) =>
        i18n.t(
          (body as { enabled: boolean }).enabled
            ? 'feedback.account.twoStepOn'
            : 'feedback.account.twoStepOff',
        ),
    },
  })

  return {
    twoFactorEnabled: user?.twoFactorEnabled ?? false,
    twoFactorRequired: user?.twoFactorRequired ?? false,
    devices,
    signOutDevice,
    setTwoFactor,
  }
}
