# Design System → Tailwind mapping

Source: Figma "Tokens Wizard" boards (`docs/ui/design-system/`, kept locally).
Implementation: `apps/web/src/styles/tokens/primitives.css` (raw palette) and `theme.css` (semantic → utilities).

Tailwind's default colours, font sizes, radii and shadows are **disabled**: only the classes below exist.

## Colours (Semantic Themes, light mode)

| Figma token | Utility | Primitive |
|---|---|---|
| text/primary | `text-fg-primary` | primary-500 |
| text/secondary | `text-fg-secondary` | secondary-500 |
| text/black | `text-fg-default` | gray-950 |
| text/disabled | `text-fg-disabled` | gray-400 |
| text/inverse | `text-fg-inverse` | gray-50 |
| text/link, link-hover | `text-fg-link`, `hover:text-fg-link-hover` | primary-600 / 700 |
| text/on-success·warning·error·info | `text-fg-success` · `-warning` · `-error` · `-info` | *-500 |
| icon/primary·secondary·disabled·inverse | `text-icon-primary` … | primary-500 · secondary-500 · gray-300 · gray-50 |
| background/default·subtle | `bg-background`, `bg-background-subtle` | gray-50 |
| background/primary·secondary | `bg-background-primary`, `bg-background-secondary` | primary-50 · secondary-50 |
| surface (cards, white) | `bg-surface` | white *(not on the board; cards in screens are white)* |
| surface/primary·secondary·inverse·elevated·sunken | `bg-surface-primary` … | primary-100 · secondary-200 · gray-900 · gray-50 · gray-200 |
| action/primary-default·hover·pressed·disabled | `bg-action-primary`, `-hover`, `-pressed`, `-disabled` | primary-500 · 700 · 800 · gray-300 |
| action/secondary-* | `bg-action-secondary` … | secondary-500 · 700 · 800 · gray-300 |
| action/ghost-default·hover·pressed | `bg-action-ghost`, `-hover`, `-pressed` | gray-200 · 100 · 300 |
| border/default·strong·subtle·focused·disabled | `border-line`, `border-line-strong`, `-subtle`, `-focused`, `-disabled` | gray-300 · 400 · 200 · primary-500 · gray-200 |
| status/success·hover·pressed·subtle | `bg-success` … `bg-success-subtle` | success-500 · 700 · 800 · 50 |
| status/error-* · warning-* · info-* | `bg-error` … | *-600 · 700 · 800 · 50 |

Domain colours (not in Figma, derived from status): `attendance-on-time|late|absent|partial|excused|pending`,
`presence-online|away|busy|offline`. They are kept separate on purpose (SRS §5.4, §7).

## Typography (Plus Jakarta Sans)

| Style | Utility | Size / line height |
|---|---|---|
| Title-1 · 2 · 3 | `text-title-1` · `-2` · `-3` | 72/88 · 64/76 · 56/68 |
| H1 … H6 | `text-h1` … `text-h6` | 56/68 · 48/58 · 40/48 · 32/38 · 24/30 · 20/24 |
| Body-1 … 4 | `text-body-1` … `text-body-4` | 18/28 · 16/24 · 14/20 · 12/16 |
| Label-1 … 3 | `text-label-1` … `text-label-3` | 16/22 · 14/20 · 12/16 |
| Caption-1 · 2 | `text-caption-1` · `-2` | 10/12 · 9/10 |

Weights combine with the style: `/ Regular` → `font-normal`, `/ Medium` → `font-medium`,
`/ Semi Bold` → `font-semibold`, `/ Bold` → `font-bold`. Example: *H5 / Semi Bold* = `text-h5 font-semibold`.

## Radius, spacing, borders, opacity

- Radius: `rounded-0`, `rounded-2`, `rounded-4`, `rounded-8`, `rounded-16`, `rounded-24`, `rounded-full`.
- Spacing: Tailwind's 4 px scale is exactly the board (`p-1` = 4 px, `gap-6` = 24 px, `p-0.5` = 2 px …).
- Border width: `border` (1), `border-2`, `border-3`, `border-4`, `border-6`, `border-8`, `border-12`, `border-16`.
- Opacity: any 5 % step, e.g. `bg-action-primary/10`, `opacity-60`.

## Effects

`shadow-xs|sm|md|lg|xl|2xl`, `inset-shadow-sm|md`, `shadow-glow-sm|md`, `blur-sm|md|lg|xl`, `glass-sm|md|lg|xl`.

> **To confirm with design:** the Effect Styles board shows names only, so shadow/glass values are standard
> approximations. Dark mode is not designed; the app is light-only until it is.
