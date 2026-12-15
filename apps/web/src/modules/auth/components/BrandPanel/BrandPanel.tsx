import logo3d from '@/assets/brand/logo-3d.png'
import orbitBlue from '@/assets/brand/auth/orbit-blue.png'
import orbitCyan from '@/assets/brand/auth/orbit-cyan.png'
import orbitOrange from '@/assets/brand/auth/orbit-orange.png'
import orbitPink from '@/assets/brand/auth/orbit-pink.png'
import orbitPurple from '@/assets/brand/auth/orbit-purple.png'
import stars from '@/assets/brand/auth/stars.png'
import { cn } from '@/shared/utils/cn'
import { Logo } from '@/shared/components/atoms'

export interface BrandPanelProps {
  quote: string
  author: string
  className?: string
}

/** Design frame width of the panel; every layer below is positioned in these units. */
const FRAME = 640
const toPercent = (px: number) => `${(px / FRAME) * 100}%`

/** Layer positions measured on docs/ui/00-auth (top-left of each exported PNG, glow included). */
const LAYERS = [
  { src: logo3d, x: 88, y: 115, width: 439 },
  { src: orbitPurple, x: 94, y: 214, width: 60 },
  { src: orbitBlue, x: 544, y: 144, width: 48 },
  { src: orbitCyan, x: 504, y: 284, width: 52 },
  { src: orbitPink, x: 134, y: 464, width: 50 },
  { src: orbitOrange, x: 454, y: 504, width: 56 },
]

/**
 * Dark brand panel (left side of the auth screens): purple glow, stars, 3D logo and orbiting dots,
 * with the testimonial pinned to the bottom. Layers scale with the panel width.
 */
export function BrandPanel({ quote, author, className }: BrandPanelProps) {
  return (
    <aside
      className={cn(
        '@container-size relative flex flex-col overflow-hidden bg-brand-panel p-10',
        className,
      )}
    >
      <img
        src={stars}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full object-cover object-top"
      />

      {/* Art keeps the design's 640×894 proportions: sized by the smaller of panel width/height. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 aspect-square w-[min(100cqw,71.6cqh)] -translate-x-1/2"
      >
        {LAYERS.map((layer) => (
          <img
            key={layer.src}
            src={layer.src}
            alt=""
            className="absolute max-w-none"
            style={{
              left: toPercent(layer.x),
              top: toPercent(layer.y),
              width: toPercent(layer.width),
            }}
          />
        ))}
      </div>

      <Logo tone="light" className="relative" />

      <figure className="relative mt-auto flex max-w-136 flex-col gap-6 ps-1.75 pb-10">
        <blockquote className="text-h6 font-semibold text-fg-inverse">{quote}</blockquote>
        <figcaption className="text-body-2 text-fg-muted">{author}</figcaption>
      </figure>
    </aside>
  )
}
