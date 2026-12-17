import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { VirtualOfficeView } from '@/shared/components/organisms'

/** Virtual office — source: docs/ui/04-student-dashboard/Virtual office(-1) (2).png (shared view). */
export function StudentOfficePage() {
  const navigate = useNavigate()
  return <VirtualOfficeView office={officeMock} onLeave={() => void navigate(paths.student.home)} />
}
