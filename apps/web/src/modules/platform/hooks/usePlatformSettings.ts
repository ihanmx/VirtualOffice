import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { platformKeys } from '../api/platform.api'
import { settingsApi, type PlatformSettings } from '../api/settings.api'

/** Settings of the whole platform. */
export function usePlatformSettings() {
  const queryClient = useQueryClient()
  const settings = useQuery({ queryKey: platformKeys.settings, queryFn: settingsApi.get })
  const change = useMutation({
    mutationFn: settingsApi.change,
    onSuccess: (saved) => queryClient.setQueryData<PlatformSettings>(platformKeys.settings, saved),
    meta: {
      success: (data) =>
        i18n.t(
          (data as PlatformSettings).registration_open
            ? 'feedback.platform.registrationOpened'
            : 'feedback.platform.registrationClosed',
        ),
    },
  })
  return { settings, change }
}
