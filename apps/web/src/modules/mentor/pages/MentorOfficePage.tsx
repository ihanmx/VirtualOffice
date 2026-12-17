import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { officeMock } from '@/mocks/office.mock'
import { VirtualOfficeView } from '@/shared/components/organisms'

/** Virtual office — source: docs/ui/03-mentor-dashboard/Virtual office(-1).png (shared view). */
export function MentorOfficePage() {
  const navigate = useNavigate()
  return <VirtualOfficeView office={officeMock} onLeave={() => void navigate(paths.mentor.home)} />
}
