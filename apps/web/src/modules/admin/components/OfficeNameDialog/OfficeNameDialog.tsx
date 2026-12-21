import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'

const MAX_NAME = 120

export interface OfficeNameDialogProps {
  /** Title of the dialog (new office or rename). */
  title: string
  /** Current name when renaming. */
  initialName?: string
  onClose: () => void
  onSave: (name: string) => void
}

/** Office name: used to create an office (it starts with the default map) or rename one. */
export function OfficeNameDialog({
  title,
  initialName = '',
  onClose,
  onSave,
}: OfficeNameDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(initialName)
  const [touched, setTouched] = useState(false)
  const trimmed = name.trim()
  const error = touched && !trimmed ? t('admin.offices.errors.name') : undefined

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="office-name">
            {t('admin.offices.save')}
          </Button>
        </>
      }
    >
      <form
        id="office-name"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          setTouched(true)
          if (trimmed) onSave(trimmed)
        }}
      >
        <FormField id="office-name-input" label={t('admin.offices.name')} error={error}>
          <Input
            id="office-name-input"
            value={name}
            maxLength={MAX_NAME}
            aria-invalid={!!error}
            onChange={(event) => setName(event.target.value)}
          />
        </FormField>
      </form>
    </Modal>
  )
}
