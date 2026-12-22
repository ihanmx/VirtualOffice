import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@/shared/components/molecules'

export interface StatusFilterProps<T extends string> {
  statuses: readonly T[]
  value: T
  onChange: (status: T) => void
  labelOf: (status: T) => string
}

/** Status tabs above a list. */
export function StatusFilter<T extends string>({
  statuses,
  value,
  onChange,
  labelOf,
}: StatusFilterProps<T>) {
  const { t } = useTranslation()
  return (
    <SegmentedControl
      label={t('platform.filter')}
      value={value}
      onChange={onChange}
      className="self-start border border-line-strong max-sm:w-full"
      itemClassName="px-3 py-1.5 text-body-3 sm:flex-none"
      options={statuses.map((status) => ({ value: status, label: labelOf(status) }))}
    />
  )
}
