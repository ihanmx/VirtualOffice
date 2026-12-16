export type AvatarTone =
  'pastel' | 'purple' | 'blue' | 'cyan' | 'green' | 'teal' | 'brown' | 'red' | 'navy'

const AUTO_TONES: AvatarTone[] = ['purple', 'blue', 'cyan', 'green', 'teal', 'brown', 'red', 'navy']

/** "Sara Al-Amri" → "SA". */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/** Same name → same colour, so a person keeps their colour across screens. */
export function avatarToneFor(name: string): AvatarTone {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return AUTO_TONES[Math.abs(hash) % AUTO_TONES.length] ?? 'purple'
}
