import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input } from '@/shared/components/atoms'
import { FormField, Modal } from '@/shared/components/molecules'
import { folderFormSchema, type FolderForm } from '../../schema/recordings.schema'

export interface ChangeFolderDialogProps {
  folder: string
  saving: boolean
  onClose: () => void
  onSave: (folder: string) => void
}

/**
 * Where recordings go in Drive (SRS §8.1, §8.3). Until Laravel's Google Picker flow exists the
 * admin types the folder path. Mount only while open.
 */
export function ChangeFolderDialog({ folder, saving, onClose, onSave }: ChangeFolderDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FolderForm>({
    resolver: zodResolver(folderFormSchema),
    defaultValues: { folder },
  })
  const error = errors.folder?.message

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('recordings.folderDialog.title')}
      description={t('recordings.folderDialog.description')}
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="drive-folder" disabled={saving}>
            {t('recordings.folderDialog.save')}
          </Button>
        </>
      }
    >
      <form id="drive-folder" noValidate onSubmit={handleSubmit((values) => onSave(values.folder))}>
        <FormField
          id="drive-folder-name"
          label={t('recordings.folderDialog.label')}
          error={error ? t(error) : undefined}
        >
          <Input
            id="drive-folder-name"
            maxLength={200}
            aria-invalid={!!error}
            {...register('folder')}
          />
        </FormField>
      </form>
    </Modal>
  )
}
