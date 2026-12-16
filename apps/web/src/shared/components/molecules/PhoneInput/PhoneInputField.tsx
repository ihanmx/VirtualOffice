import { useController, type Control, type FieldValues, type Path } from 'react-hook-form'
import { PhoneInput } from './PhoneInput'

export interface PhoneInputFieldProps<T extends FieldValues> {
  control: Control<T>
  /** Field holding the national number. */
  name: Path<T>
  /** Field holding the ISO country code. */
  countryName: Path<T>
  id: string
}

/** PhoneInput bound to react-hook-form (number + country code in two fields). */
export function PhoneInputField<T extends FieldValues>({
  control,
  name,
  countryName,
  id,
}: PhoneInputFieldProps<T>) {
  const phone = useController({ control, name })
  const country = useController({ control, name: countryName })

  return (
    <PhoneInput
      id={id}
      ref={phone.field.ref}
      country={country.field.value}
      onCountryChange={country.field.onChange}
      value={phone.field.value}
      onChange={phone.field.onChange}
      onBlur={phone.field.onBlur}
      aria-invalid={phone.fieldState.invalid}
    />
  )
}
