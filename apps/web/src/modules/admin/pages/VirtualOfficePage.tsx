import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { VirtualOfficeView } from '@/shared/components/organisms'

/** Virtual office — source: docs/ui/02-admin-dashboard/Virtual office(-1).png (shared view). */
export function VirtualOfficePage() {
  const navigate = useNavigate()
  return (
    <VirtualOfficeView office={officeMock} onLeave={() => void navigate(paths.admin.overview)} />
  )
}
