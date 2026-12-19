import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeApi, officeKeys, type OfficeSettings } from '../api/office.api'

/** Templates, the organization's office settings, and saving them (Rooms page). */
export function useOffice() {
  const queryClient = useQueryClient()
  const templates = useQuery({ queryKey: officeKeys.templates, queryFn: officeApi.templates })
  const settings = useQuery({ queryKey: officeKeys.settings, queryFn: officeApi.settings })
  const save = useMutation({
    mutationFn: officeApi.save,
    onMutate: (next: OfficeSettings) => {
      const previous = queryClient.getQueryData<OfficeSettings>(officeKeys.settings)
      queryClient.setQueryData(officeKeys.settings, next)
      return { previous }
    },
    onError: (_error, _next, context) =>
      queryClient.setQueryData(officeKeys.settings, context?.previous),
    onSuccess: (saved) => queryClient.setQueryData(officeKeys.settings, saved),
  })
  return { templates, settings, save }
}
