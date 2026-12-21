import type { NavGroup } from '@/shared/types/navigation'

/** The menu with live count pills, by item path (0 or missing = no pill). */
export const withNavBadges = (
  groups: NavGroup[],
  badges: Record<string, number | undefined>,
): NavGroup[] =>
  groups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, badge: badges[item.to] || undefined })),
  }))
