import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { expect, it } from 'vitest'
import { PhoneInputField } from './PhoneInputField'

function Form() {
  const { control } = useForm({ defaultValues: { country: 'EG', phone: '' } })
  return <PhoneInputField control={control} name="phone" countryName="country" id="phone" />
}

it('selects the country of a pasted number', async () => {
  const user = userEvent.setup()
  render(<Form />)
  const input = screen.getByRole('textbox')
  expect(screen.getByRole('combobox')).toHaveTextContent('+20')

  await user.click(input)
  await user.paste('+966 55 123 4567')

  expect(screen.getByRole('combobox')).toHaveTextContent('+966')
  expect(input).toHaveValue('55 123 4567')
})

it('selects the country of a number typed with its code', async () => {
  const user = userEvent.setup()
  render(<Form />)

  await user.type(screen.getByRole('textbox'), '+971501234567')

  expect(screen.getByRole('combobox')).toHaveTextContent('+971')
  expect(screen.getByRole('textbox')).toHaveValue('501234567')
})
