import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@/shared/components/atoms'
import { Panel } from '@/shared/components/molecules'
import type { UsageMeter } from '../../types/admin.types'

/** "Usage this month": one bar per plan limit (seats, spaces, storage, guest minutes). */
export function UsagePanel({ meters }: { meters: UsageMeter[] }) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  const amount = (value: number, unit?: string) =>
    unit ? `${number.format(value)} ${unit}` : number.format(value)

  return (
    <Panel
      title={<span className="text-body-1">{t('admin.billing.usage')}</span>}
      className="border-line-strong"
    >
      <ul className="flex flex-col gap-4">
        {meters.map((meter) => {
          const label = t(`admin.billing.meters.${meter.key}`)
          return (
            <li key={meter.key}>
              <p className="flex justify-between gap-4 text-body-3">
                <span className="text-fg-default">{label}</span>
                <span className="text-fg-slate">
                  {amount(meter.used, meter.unit)} /{' '}
                  {meter.limit === null ? '∞' : amount(meter.limit, meter.unit)}
                </span>
              </p>
              <ProgressBar
                value={meter.limit ? (meter.used / meter.limit) * 100 : 0}
                label={label}
                className="mt-2 h-1"
              />
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
