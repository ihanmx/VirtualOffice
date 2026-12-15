import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { authApi } from '../api/auth.api'
import { registerCompanyDefaults, registerCompanySchema } from '../schema/auth.schema'
import type { RegisterCompanyForm } from '../types/auth.types'
import { applyServerErrors, errorMessage } from '../utils/applyServerErrors'
import { registerCompanyFieldMap, toRegisterCompanyRequest } from '../utils/auth.mappers'

/** "Register your company" request form. The company can sign in once an admin approves it. */
export function useRegisterCompany() {
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<RegisterCompanyForm>({
    resolver: zodResolver(registerCompanySchema),
    defaultValues: registerCompanyDefaults,
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: RegisterCompanyForm) =>
      authApi.registerCompany(toRegisterCompanyRequest(values)),
    onError: (error) => {
      if (!applyServerErrors(error, form.setError, registerCompanyFieldMap)) {
        setFormError(errorMessage(error))
      }
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    mutation.mutate(values)
  })

  return {
    form,
    onSubmit,
    formError,
    isSubmitting: mutation.isPending,
    isSubmitted: mutation.isSuccess,
  }
}
