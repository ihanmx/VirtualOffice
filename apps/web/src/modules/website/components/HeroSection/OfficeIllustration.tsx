import { useTranslation } from 'react-i18next'
import avatarAmber from '@/assets/website/live/avatar-amber.png'
import avatarPink from '@/assets/website/live/avatar-pink.png'
import avatarPurple from '@/assets/website/live/avatar-purple.png'
import logoGlow from '@/assets/website/live/logo-glow.png'
import proximityPulse from '@/assets/website/live/proximity-pulse.png'
import pulseRingCyan from '@/assets/website/live/pulse-ring-cyan.png'
import pulseRingPurple from '@/assets/website/live/pulse-ring-purple.png'
import officeRender from '@/assets/website/office-render.png'
import { cn } from '@/shared/utils/cn'
import { LiveToast } from './LiveToast'

/** The render is 620×500; layers are placed in those units and scale with the card. */
const x = (px: number) => `${(px / 620) * 100}%`
const y = (px: number) => `${(px / 500) * 100}%`

const AVATARS = [
  { src: avatarPink, walk: 'hero-walk-1' },
  { src: avatarPurple, walk: 'hero-walk-2' },
  { src: avatarAmber, walk: 'hero-walk-3' },
  { src: avatarPink, walk: 'hero-walk-4' },
  { src: avatarPurple, walk: 'hero-walk-5' },
]

export interface OfficeIllustrationProps {
  /** Floating notifications (home hero). The large Features version has none. */
  toasts?: boolean
  className?: string
}

/** Isometric office render + live layers (pings, walking avatars) + optional toasts. */
export function OfficeIllustration({ toasts = true, className }: OfficeIllustrationProps) {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'hero-card relative aspect-[620/500] w-full overflow-hidden rounded-[20px] shadow-xl',
        className,
      )}
    >
      <img
        src={officeRender}
        alt={t('home.hero.illustrationAlt')}
        className="absolute inset-0 size-full object-cover"
      />

      <div aria-hidden="true" className="absolute inset-0">
        {/* Locked door: soft red glow */}
        <span
          className="hero-door absolute rounded-full bg-error mix-blend-screen blur-xl"
          style={{ left: x(290), top: y(70), width: x(50), height: y(80) }}
        />

        {/* Meeting pod floor ring */}
        <img
          src={proximityPulse}
          alt=""
          className="hero-floor absolute"
          style={{ left: x(264), top: y(314), width: x(96) }}
        />

        {/* Central logo: glow, radar ping and ring (the C itself is in the render) */}
        <img
          src={logoGlow}
          alt=""
          className="hero-glow absolute"
          style={{ left: x(200), top: y(95), width: x(210) }}
        />
        <img
          src={pulseRingCyan}
          alt=""
          className="hero-ping absolute"
          style={{ left: x(250), top: y(145), width: x(110) }}
        />
        <img
          src={pulseRingPurple}
          alt=""
          className="absolute"
          style={{ left: x(250), top: y(145), width: x(110) }}
        />

        {/* People walking between rooms */}
        {AVATARS.map((avatar) => (
          <img
            key={avatar.walk}
            src={avatar.src}
            alt=""
            className={`hero-walk ${avatar.walk} absolute -translate-1/2`}
            style={{ width: x(34) }}
          />
        ))}
      </div>

      {toasts && (
        <>
          <LiveToast
            tone="success"
            title={t('home.hero.toastJoinTitle')}
            body={t('home.hero.toastJoinBody')}
            className="hero-toast-1 start-[2.7%] top-[3.4%]"
          />
          <LiveToast
            tone="info"
            title={t('home.hero.toastRecordingTitle')}
            body={t('home.hero.toastRecordingBody')}
            className="hero-toast-2 end-[2.7%] bottom-[3.4%]"
          />
        </>
      )}
    </div>
  )
}
