import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { useLiveOffice, WorldStatusBadge } from '@/modules/world'
import { VirtualOfficeView } from '@/shared/components/organisms'

/**
 * Virtual office — source: docs/ui/02-admin-dashboard/Virtual office(-1).png (shared view).
 * The live 2D world when the world server runs; the office picture otherwise.
 */
export function VirtualOfficePage() {
  const navigate = useNavigate()
  const world = useLiveOffice(officeMock)
  return (
    <VirtualOfficeView
      office={world.office}
      scene={world.scene}
      onResetView={world.resetView}
      status={<WorldStatusBadge status={world.status} />}
      onLeave={() => void navigate(paths.admin.overview)}
    />
  )
}
