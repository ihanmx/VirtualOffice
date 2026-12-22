import { Fragment } from 'react'
import { cn } from '@/shared/utils/cn'
import { usePlans } from '../../hooks/usePlans'
import { useSiteText } from '../../hooks/useSiteText'
import { SectionHeading } from '../SectionHeading'

/** Values: `yes` and `no` render as styled words; anything else is shown as it is. */
interface Group {
  title: string
  rows: { label: string; values: string[] }[]
}

/** The built-in table, as keys of `pricing.groups`, `pricing.rows` and `pricing.values`. */
const GROUPS: Group[] = [
  {
    title: 'workspace',
    rows: [
      { label: 'members', values: ['upTo15', 'unlimited', 'unlimited'] },
      { label: 'workspaces', values: ['one', 'five', 'five'] },
      { label: 'rooms', values: ['four', 'unlimited', 'unlimited'] },
      { label: 'virtualOffice', values: ['yes', 'yes', 'yes'] },
      { label: 'attendance', values: ['yes', 'yes', 'yes'] },
      { label: 'auditLog', values: ['yes', 'yes', 'yes'] },
    ],
  },
  {
    title: 'reporting',
    rows: [
      { label: 'reports', values: ['daily', 'weeklyMonthly', 'weeklyMonthly'] },
      { label: 'csv', values: ['yes', 'no', 'no'] },
      { label: 'drive', values: ['no', 'yes', 'yes'] },
    ],
  },
  {
    title: 'access',
    rows: [
      { label: 'links', values: ['no', 'yes', 'yes'] },
      { label: 'retention', values: ['no', 'no', 'yes'] },
      { label: 'analytics', values: ['no', 'no', 'yes'] },
      { label: 'support', values: ['no', 'no', 'yes'] },
    ],
  },
]

/** Index of the highlighted (dark header) plan column. */
const FEATURED = 1

/** Pricing → "Compare plans in detail" table (monthly prices). */
export function CompareTable() {
  const { t, list } = useSiteText('pricing')
  const plans = usePlans()

  const groups = list<Group>(
    'pricing.compare.groups',
    GROUPS.map((group) => ({
      title: t(`pricing.groups.${group.title}`),
      rows: group.rows.map((row) => ({
        label: t(`pricing.rows.${row.label}`),
        values: row.values.map((value) =>
          value === 'yes' || value === 'no' ? value : t(`pricing.values.${value}`),
        ),
      })),
    })),
  )

  const cellText = (value: string) => {
    if (value === 'yes') return <span className="text-fg-primary">{t('pricing.included')}</span>
    if (value === 'no') return <span className="text-fg-muted">{t('pricing.notListed')}</span>
    return <span className="text-fg-default">{value}</span>
  }

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading
          title={t('pricing.compare.title')}
          subtitle={t('pricing.compare.subtitle')}
        />
        <div className="mt-10 overflow-x-auto rounded-24 border border-line-soft">
          <table className="w-full min-w-80 table-fixed border-collapse text-center text-body-3 sm:table-auto sm:text-body-1">
            <thead>
              <tr>
                <th scope="col" className="px-3 py-4 text-start font-normal sm:px-6 sm:py-6">
                  <span className="block text-body-3 font-semibold text-fg-default sm:text-h6">
                    {t('pricing.compare.planFeatures')}
                  </span>
                  <span className="mt-2 block text-body-4 text-fg-muted sm:text-body-3">
                    {t('pricing.compare.monthlyBilling')}
                  </span>
                </th>
                {plans.map((plan, index) => (
                  <th
                    key={plan.name}
                    scope="col"
                    className={cn(
                      'w-[23%] px-1 py-4 font-normal sm:w-1/5 sm:px-4 sm:py-6',
                      index === FEATURED ? 'bg-brand-night text-fg-inverse' : 'text-fg-default',
                    )}
                  >
                    {index === FEATURED && (
                      <span className="block text-body-4">{t('home.pricing.popular')}</span>
                    )}
                    <span className="mt-1 block text-body-4 font-semibold sm:text-h6">
                      {plan.name}
                    </span>
                    <span
                      className={cn(
                        'mt-2 block text-body-4 sm:text-body-3',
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
              {groups.map((group) => (
                <Fragment key={group.title}>
                  <tr className="bg-background">
                    <th
                      scope="colgroup"
                      colSpan={plans.length + 1}
                      className="px-3 py-3 text-start text-body-3 font-semibold text-fg-default sm:px-6"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-b border-line-soft last:border-b-0">
                      <th
                        scope="row"
                        className="px-3 py-4 text-start font-normal text-fg-default sm:px-6 sm:py-5"
                      >
                        {row.label}
                      </th>
                      {/* One cell per plan: the table's text may list fewer or more than there are. */}
                      {plans.map((plan, index) => (
                        <td
                          key={plan.name}
                          className={cn(
                            'px-1 py-4 text-body-4 sm:px-4 sm:py-5 sm:text-body-1',
                            index === FEATURED && 'bg-background',
                          )}
                        >
                          {cellText(row.values[index] ?? 'no')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-body-3 text-fg-muted sm:mt-10">{t('pricing.compare.note')}</p>
      </div>
    </section>
  )
}
