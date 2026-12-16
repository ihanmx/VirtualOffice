import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '../SectionHeading'

interface Plan {
  name: string
  price: string
}

/** Cell value: `included` / `notListed` render as styled words; anything else is a locale key. */
type Cell = 'included' | 'notListed' | string

const GROUPS: { title: string; rows: { label: string; cells: [Cell, Cell, Cell] }[] }[] = [
  {
    title: 'workspace',
    rows: [
      { label: 'members', cells: ['upTo15', 'unlimited', 'unlimited'] },
      { label: 'workspaces', cells: ['one', 'five', 'five'] },
      { label: 'rooms', cells: ['four', 'unlimited', 'unlimited'] },
      { label: 'virtualOffice', cells: ['included', 'included', 'included'] },
      { label: 'attendance', cells: ['included', 'included', 'included'] },
      { label: 'auditLog', cells: ['included', 'included', 'included'] },
    ],
  },
  {
    title: 'reporting',
    rows: [
      { label: 'reports', cells: ['daily', 'weeklyMonthly', 'weeklyMonthly'] },
      { label: 'csv', cells: ['included', 'notListed', 'notListed'] },
      { label: 'drive', cells: ['notListed', 'included', 'included'] },
    ],
  },
  {
    title: 'access',
    rows: [
      { label: 'links', cells: ['notListed', 'included', 'included'] },
      { label: 'retention', cells: ['notListed', 'notListed', 'included'] },
      { label: 'analytics', cells: ['notListed', 'notListed', 'included'] },
      { label: 'support', cells: ['notListed', 'notListed', 'included'] },
    ],
  },
]

/** Index of the highlighted (dark header) plan column. */
const FEATURED = 1

/** Pricing → "Compare plans in detail" table (monthly prices). */
export function CompareTable() {
  const { t } = useTranslation()
  const plans = useTranslatedList<Plan>('home.pricing.plans')

  const cellText = (cell: Cell) => {
    if (cell === 'included') return <span className="text-fg-primary">{t('pricing.included')}</span>
    if (cell === 'notListed') return <span className="text-fg-muted">{t('pricing.notListed')}</span>
    return <span className="text-fg-default">{t(`pricing.values.${cell}`)}</span>
  }

  return (
    <section className="bg-surface py-20 lg:py-24">
      <div className="mx-auto max-w-320 px-6 xl:px-0">
        <SectionHeading
          title={t('pricing.compare.title')}
          subtitle={t('pricing.compare.subtitle')}
        />
        <div className="mt-10 overflow-x-auto rounded-24 border border-line-soft">
          <table className="w-full min-w-200 border-collapse text-center text-body-1">
            <thead>
              <tr>
                <th scope="col" className="px-6 py-6 text-start font-normal">
                  <span className="block text-h6 font-semibold text-fg-default">
                    {t('pricing.compare.planFeatures')}
                  </span>
                  <span className="mt-2 block text-body-3 text-fg-muted">
                    {t('pricing.compare.monthlyBilling')}
                  </span>
                </th>
                {plans.map((plan, index) => (
                  <th
                    key={plan.name}
                    scope="col"
                    className={cn(
                      'w-1/5 px-4 py-6 font-normal',
                      index === FEATURED ? 'bg-brand-night text-fg-inverse' : 'text-fg-default',
                    )}
                  >
                    {index === FEATURED && (
                      <span className="block text-body-4">{t('home.pricing.popular')}</span>
                    )}
                    <span className="mt-1 block text-h6 font-semibold">{plan.name}</span>
                    <span
                      className={cn(
                        'mt-2 block text-body-3',
                        index === FEATURED ? 'text-fg-inverse' : 'text-fg-muted',
                      )}
                    >
                      {plan.price} {t('home.pricing.perSeat')}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GROUPS.map((group) => (
                <Fragment key={group.title}>
                  <tr className="bg-background">
                    <th
                      scope="colgroup"
                      colSpan={4}
                      className="px-6 py-3 text-start text-body-3 font-semibold text-fg-default"
                    >
                      {t(`pricing.groups.${group.title}`)}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-b border-line-soft last:border-b-0">
                      <th scope="row" className="px-6 py-5 text-start font-normal text-fg-default">
                        {t(`pricing.rows.${row.label}`)}
                      </th>
                      {row.cells.map((cell, index) => (
                        <td
                          key={index}
                          className={cn('px-4 py-5', index === FEATURED && 'bg-background')}
                        >
                          {cellText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-10 text-body-3 text-fg-muted">{t('pricing.compare.note')}</p>
      </div>
    </section>
  )
}
