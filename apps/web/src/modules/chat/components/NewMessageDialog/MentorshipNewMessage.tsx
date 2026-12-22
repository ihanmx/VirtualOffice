import { useMemo } from 'react'
import { useSession } from '@/modules/auth'
import { useMentorship } from '@/modules/schedule'
import { NewMessageDialog, type ChatPerson, type NewMessageProps } from './NewMessageDialog'

/**
 * New message for mentors and students. Only admins may read the member list, so they choose from
 * the people the API links them to: their students, or their mentors.
 */
export function MentorshipNewMessage(props: NewMessageProps) {
  const myId = useSession().membership?.membershipId
  const mentorship = useMentorship()
  const people = useMemo(() => {
    const { mentors = [], students = [] } = mentorship.data ?? {}
    const found = new Map<string, ChatPerson>()
    for (const { id, name } of mentors) found.set(id, { id, name, roleKey: 'roles.mentor' })
    for (const { id, name } of students) found.set(id, { id, name, roleKey: 'roles.student' })
    if (myId) found.delete(myId)
    return [...found.values()]
  }, [mentorship.data, myId])

  return (
    <NewMessageDialog
      {...props}
      people={people}
      isPending={mentorship.isPending}
      error={mentorship.data ? null : mentorship.error}
      onRetry={() => void mentorship.refetch()}
    />
  )
}
