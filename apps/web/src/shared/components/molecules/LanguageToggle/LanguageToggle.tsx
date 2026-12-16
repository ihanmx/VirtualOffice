import { useTranslation } from 'react-i18next'
import { IconButton } from '../../atoms'

/** English ⇄ Arabic switch. Shows the language you will switch to. */
export function LanguageToggle({ className }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const isArabic = i18n.language === 'ar'

  return (
    <IconButton
      aria-label={t('common.switchLanguage')}
      className={className}
      onClick={() => void i18n.changeLanguage(isArabic ? 'en' : 'ar')}
    >
      {isArabic ? 'EN' : 'ع'}
    </IconButton>
  )
}
