/**
 * MOCK DATA — the organization's chat, the same for every role. UI stage only.
 * TODO(realtime): replace with the chat API / realtime channel.
 */
import { setHours, setMinutes, startOfToday } from 'date-fns'
import type { ChatMessage, Conversation } from '@/shared/types/chat'

const at = (hour: number, minute: number) => setMinutes(setHours(startOfToday(), hour), minute)

export const chatConversations: Conversation[] = [
  { id: 'general', kind: 'channel', name: 'general' },
  { id: 'frontend', kind: 'channel', name: 'Frontend' },
  { id: 'mentors', kind: 'channel', name: 'Mentors' },
  { id: 'dm-laila', kind: 'direct', name: 'Laila Mansour', tone: 'brown' },
  { id: 'dm-sara', kind: 'direct', name: 'Sara Nabil', tone: 'blue' },
]

export const chatMessages: Record<string, ChatMessage[]> = {
  general: [
    {
      id: 'g1',
      author: 'Omar Haddad',
      tone: 'purple',
      sentAt: at(18, 1),
      body: 'Good evening everyone, Studio A is open for the standup.',
    },
    {
      id: 'g2',
      author: 'Sara Nabil',
      tone: 'blue',
      sentAt: at(18, 3),
      body: 'On my way, walking over now 🚶',
    },
    {
      id: 'g3',
      author: 'Laila Mansour',
      tone: 'brown',
      sentAt: at(18, 10),
      body: 'Backend office hours moved to the Lounge today.',
    },
    {
      id: 'g4',
      author: 'Sara Al-Amri',
      sentAt: at(18, 12),
      body: 'Okay, I’ll come to you after the session',
      mine: true,
    },
  ],
  frontend: [
    {
      id: 'f1',
      author: 'Omar Haddad',
      tone: 'purple',
      sentAt: at(17, 40),
      body: 'Code review for the auth screens at 7 PM in Studio A.',
    },
  ],
  mentors: [],
  'dm-laila': [
    {
      id: 'l1',
      author: 'Laila Mansour',
      tone: 'brown',
      sentAt: at(16, 5),
      body: 'Can you approve my attendance correction from yesterday?',
    },
  ],
  'dm-sara': [],
}
