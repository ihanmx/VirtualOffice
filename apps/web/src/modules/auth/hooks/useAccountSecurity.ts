import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
  })
  const setTwoFactor = useMutation({
    mutationFn: authApi.setTwoFactor,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: authKeys.me }),
  })

  return {
    twoFactorEnabled: user?.twoFactorEnabled ?? false,
    twoFactorRequired: user?.twoFactorRequired ?? false,
    devices,
    signOutDevice,
    setTwoFactor,
  }
}
