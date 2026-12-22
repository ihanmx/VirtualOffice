import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocker, useSearchParams } from 'react-router'
import { Button, Select } from '@/shared/components/atoms'
import {
  AsyncContent,
  ConfirmDialog,
  EmptyPanel,
  PageHeader,
  Panel,
  SegmentedControl,
} from '@/shared/components/molecules'
import { formatDateTime } from '@/shared/utils/dates'
import { SITE_LOCALES, type SiteContent, type SiteLocale, type SitePage } from '../api/site.api'
import { ContentEditor } from '../components/ContentEditor'
import { useSitePage, useSitePages } from '../hooks/useSitePage'
import { humanize } from '@/shared/utils/labels'
import { setAt } from '../utils/siteContent'

interface EditorProps {
  page: string
  locale: SiteLocale
  saved: SitePage
  save: ReturnType<typeof useSitePage>['save']
  reset: ReturnType<typeof useSitePage>['reset']
}

/** The text of one page in one language. Mount per page, language and saved version. */
function SiteTextForm({ page, locale, saved, save, reset }: EditorProps) {
  const { t, i18n } = useTranslation()
  const original = Object.keys(saved.content).length ? saved.content : (saved.default ?? {})
  const [draft, setDraft] = useState<SiteContent>(original)
  const [resetting, setResetting] = useState(false)
  const changed = JSON.stringify(draft) !== JSON.stringify(original)
  const name = t(`platform.site.pages.${page}`, { defaultValue: humanize(page) })
  // Another page, another language or a menu link: ask before the changes are lost.
  const blocker = useBlocker(changed)

  return (
    <Panel
      title={name}
      subtitle={
        saved.updated_at
          ? t('platform.site.edited', {
              date: formatDateTime(saved.updated_at, i18n.language),
            })
          : t('platform.site.default')
      }
      action={
        <div className="flex flex-wrap gap-3">
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            disabled={!saved.updated_at || save.isPending}
            onClick={() => setResetting(true)}
          >
            {t('platform.site.reset.action')}
          </Button>
          <Button
            size="md"
            className="px-4"
            disabled={!changed}
            loading={save.isPending}
            onClick={() => save.mutate(draft)}
          >
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <fieldset disabled={save.isPending} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <ContentEditor
          content={draft}
          fallback={saved.default}
          onChange={(path, value) => setDraft((current) => setAt(current, path, value))}
        />
      </fieldset>

      {resetting && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setResetting(false)}
          closeOnConfirm={false}
          pending={reset.isPending}
          error={reset.error?.message}
          tone="danger"
          title={t('platform.site.reset.title', { name })}
          description={t('platform.site.reset.description')}
          confirmLabel={t('platform.site.reset.action')}
          onConfirm={() => reset.mutate(undefined, { onSuccess: () => setResetting(false) })}
        />
      )}
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => !open && blocker.state === 'blocked' && blocker.reset()}
        closeOnConfirm={false}
        tone="danger"
        title={t('platform.site.leave.title')}
        description={t('platform.site.leave.description')}
        confirmLabel={t('platform.site.leave.action')}
        cancelLabel={t('platform.site.leave.stay')}
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()}
      />
    </Panel>
  )
}

/** Platform admin → the website's text, by page and language (both kept in the address). */
export function WebsiteTextPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const pages = useSitePages()
  const page = pages.data?.find((item) => item === params.get('page')) ?? pages.data?.[0]
  const locale = SITE_LOCALES.find((item) => item === params.get('lang')) ?? 'en'
  const { query, save, reset } = useSitePage(page, locale)
  const failed = [pages, query].find((item) => item.isError && !item.data)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('platform.nav.website')} subtitle={t('platform.site.subtitle')} />
      {pages.data?.length === 0 ? (
        <EmptyPanel>{t('platform.site.empty')}</EmptyPanel>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <Select
              aria-label={t('platform.site.page')}
              className="w-64"
              disabled={!pages.data}
              placeholder={t('common.loading')}
              value={page ?? ''}
              onValueChange={(next) => setParams({ page: next, lang: locale })}
              options={(pages.data ?? []).map((value) => ({
                value,
                label: t(`platform.site.pages.${value}`, { defaultValue: humanize(value) }),
              }))}
            />
            <SegmentedControl
              label={t('platform.site.language')}
              value={locale}
              onChange={(next) => page && setParams({ page, lang: next })}
              className="border border-line-strong"
              itemClassName="px-3 py-1.5 text-body-3"
              options={SITE_LOCALES.map((value) => ({
                value,
                label: t(`platform.site.languages.${value}`),
              }))}
            />
          </div>
          <AsyncContent
            isPending={!failed && !query.data}
            isError={!!failed}
            onRetry={() => void failed?.refetch()}
            loadingLabel={t('platform.site.loading')}
            errorMessage={failed?.error?.message ?? t('platform.site.loadFailed')}
          >
            {page && query.data && (
              <SiteTextForm
                // New fields for another page or language, and after a save or reset.
                key={`${page}-${locale}-${query.data.updated_at}`}
                page={page}
                locale={locale}
                saved={query.data}
                save={save}
                reset={reset}
              />
            )}
          </AsyncContent>
        </>
      )}
    </div>
  )
}
