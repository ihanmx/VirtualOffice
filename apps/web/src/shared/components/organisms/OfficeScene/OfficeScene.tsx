import type { ReactNode } from 'react'
import avatarAmber from '@/assets/office/live/avatar-amber.png'
import avatarPink from '@/assets/office/live/avatar-pink.png'
import avatarPurple from '@/assets/office/live/avatar-purple.png'
import logoGlow from '@/assets/office/live/logo-glow.png'
import proximityPulse from '@/assets/office/live/proximity-pulse.png'
import pulseRingCyan from '@/assets/office/live/pulse-ring-cyan.png'
import pulseRingPurple from '@/assets/office/live/pulse-ring-purple.png'
import officeRender from '@/assets/office/office-render.png'
import { cn } from '@/shared/utils/cn'
import './office-scene.css'

/** The render is 620×500; layers are placed in those units and scale with the scene. */
const x = (px: number) => `${(px / 620) * 100}%`
const y = (px: number) => `${(px / 500) * 100}%`

const AVATARS = [
  { src: avatarPink, walk: 'scene-walk-1' },
  { src: avatarPurple, walk: 'scene-walk-2' },
  { src: avatarAmber, walk: 'scene-walk-3' },
  { src: avatarPink, walk: 'scene-walk-4' },
  { src: avatarPurple, walk: 'scene-walk-5' },
]

export interface OfficeSceneProps {
  /** Alt text of the office render. */
  alt: string
  /** Overlays on top of the scene (toasts, call controls, panels…). */
  children?: ReactNode
  className?: string
}

/**
 * Isometric office render with live ambient layers (pings, walking avatars, door glow).
 * Website marketing image today; the virtual office placeholder until the PixiJS world arrives.
 */
export function OfficeScene({ alt, children, className }: OfficeSceneProps) {
  return (
    <div
      className={cn(
        'relative aspect-[620/500] w-full overflow-hidden rounded-[20px] shadow-xl',
        className,
      )}
    >
      <img src={officeRender} alt={alt} className="absolute inset-0 size-full object-cover" />

      <div aria-hidden="true" className="absolute inset-0">
        {/* Locked door: soft red glow */}
        <span
          className="scene-door absolute rounded-full bg-error mix-blend-screen blur-xl"
          style={{ left: x(290), top: y(70), width: x(50), height: y(80) }}
        />
        {/* Meeting pod floor ring */}
        <img
          src={proximityPulse}
          alt=""
          className="scene-floor absolute"
          style={{ left: x(264), top: y(314), width: x(96) }}
        />
        {/* Central logo: glow, radar ping and ring (the C itself is in the render) */}
        <img
          src={logoGlow}
          alt=""
          className="scene-glow absolute"
          style={{ left: x(200), top: y(95), width: x(210) }}
        />
        <img
          src={pulseRingCyan}
          alt=""
          className="scene-ping absolute"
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
            className={`scene-walk ${avatar.walk} absolute -translate-1/2`}
            style={{ width: x(34) }}
          />
        ))}
      </div>

      {children}
    </div>
  )
}
