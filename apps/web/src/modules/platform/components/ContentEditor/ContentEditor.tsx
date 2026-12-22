import { Plus, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, IconButton, Input, Textarea } from '@/shared/components/atoms'
import { FormField } from '@/shared/components/molecules'
import type { SiteContent, SiteValue } from '../../api/site.api'
import { humanize } from '@/shared/utils/labels'
import { blankLike, type SitePath } from '../../utils/siteContent'

/** Longer texts get a text area. */
const LONG_TEXT = 70

interface NodeProps {
  label: string
  value: SiteValue
  /** What the default text has here: the shape of new items when the list is empty. */
  fallback?: SiteValue
  path: SitePath
  onChange: (path: SitePath, value: SiteValue) => void
}

const childOf = (value: SiteValue | undefined, key: string | number): SiteValue | undefined =>
  value !== null && typeof value === 'object' ? (value as SiteContent)[key] : undefined

function TextNode({ label, value, path, onChange }: NodeProps & { value: string }) {
  const id = useId()
  const long = value.length > LONG_TEXT || value.includes('\n')
  const Field = long ? Textarea : Input
  return (
    <FormField id={id} label={label}>
      <Field
        id={id}
        dir="auto"
        value={value}
        {...(long && { rows: Math.min(8, Math.ceil(value.length / 80) + 1) })}
        onChange={(event: { target: { value: string } }) => onChange(path, event.target.value)}
      />
    </FormField>
  )
}

function ListNode({ label, value, fallback, path, onChange }: NodeProps & { value: SiteValue[] }) {
  const { t } = useTranslation()
  const model = value[0] ?? childOf(fallback, 0) ?? ''
  return (
    <fieldset className="flex flex-col gap-4 rounded-16 border border-line-subtle p-4">
      <legend className="px-2 text-body-2 font-semibold text-fg-default">{label}</legend>
      {value.map((item, index) => {
        const itemLabel = t('platform.site.item', { number: index + 1 })
        return (
          // Items have no id; the order only changes by adding at the end or removing.
          // eslint-disable-next-line react/no-array-index-key
          <div key={index} className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <ContentNode
                label={itemLabel}
                value={item}
                fallback={childOf(fallback, index) ?? childOf(fallback, 0)}
                path={[...path, index]}
                onChange={onChange}
              />
            </div>
            <IconButton
              aria-label={t('platform.site.removeItem', { name: `${label}, ${itemLabel}` })}
              onClick={() =>
                onChange(
                  path,
                  value.filter((_, other) => other !== index),
                )
              }
            >
              <Trash2 aria-hidden="true" />
            </IconButton>
          </div>
        )
      })}
      <Button
        variant="neutral"
        size="sm"
        className="self-start border-line-strong"
        aria-label={t('platform.site.addTo', { name: label })}
        onClick={() => onChange(path, [...value, blankLike(model)])}
      >
        <Plus aria-hidden="true" />
        {t('platform.site.addItem')}
      </Button>
    </fieldset>
  )
}

/** One value of the page: a text field, a list, or a titled group of more values. */
function ContentNode(props: NodeProps) {
  const { label, value, fallback, path, onChange } = props
  if (typeof value === 'string' || value === null)
    return <TextNode {...props} value={value ?? ''} />
  if (Array.isArray(value)) return <ListNode {...props} value={value} />
  // Numbers and switches are not wording: they are kept as they are.
  if (typeof value !== 'object') return null
  return (
    <fieldset className="flex flex-col gap-4 rounded-16 border border-line-subtle p-4">
      <legend className="px-2 text-body-2 font-semibold text-fg-default">{label}</legend>
      <ContentFields value={value} fallback={fallback} path={path} onChange={onChange} />
    </fieldset>
  )
}

/** Every value of a group, in the order the page has them. */
function ContentFields({
  value,
  fallback,
  path,
  onChange,
}: Omit<NodeProps, 'label' | 'value'> & { value: SiteContent }) {
  return Object.entries(value).map(([key, item]) => (
    <ContentNode
      key={key}
      label={humanize(key)}
      value={item}
      fallback={childOf(fallback, key)}
      path={[...path, key]}
      onChange={onChange}
    />
  ))
}

export interface ContentEditorProps {
  content: SiteContent
  fallback?: SiteContent
  onChange: (path: SitePath, value: SiteValue) => void
}

/** Edits the text of any website page: pages differ in shape, so the fields follow the data. */
export function ContentEditor({ content, fallback, onChange }: ContentEditorProps) {
  return (
    <div className="flex flex-col gap-6">
      <ContentFields value={content} fallback={fallback} path={[]} onChange={onChange} />
    </div>
  )
}
