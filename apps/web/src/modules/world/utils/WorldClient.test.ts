import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { STEP_MS, WorldClient } from './WorldClient'

/** The world server's side of the connection. */
class FakeSocket {
  static readonly OPEN = 1
  static last: FakeSocket
  readyState = 1
  sent: { t: string; dir?: string }[] = []
  onmessage?: (event: { data: string }) => void
  constructor() {
    FakeSocket.last = this
  }
  send(message: string) {
    this.sent.push(JSON.parse(message))
  }
  close() {}
  receive(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) })
  }
}

const room = (id: string, x: number, canEnter = true) => ({
  id,
  name: id,
  privacy: canEnter ? 'public' : 'private',
  bounds: { x, y: 0, w: 3, h: 1 },
  can_enter: canEnter,
})
/** One row of ten tiles: you start at the first, a room at 4-6 and a locked one at 7-9. */
const welcome = {
  t: 'welcome',
  self: 'me',
  map: { width: 10, height: 1 },
  rooms: [room('studio', 4), room('private', 7, false)],
  players: [{ id: 'me', name: 'Me', x: 0, y: 0 }],
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function enter(roomId: string) {
  const client = new WorldClient({
    workspaceId: 'w1',
    role: 'student',
    getConnection: async () => ({ url: 'ws://world', token: 't' }),
  })
  client.goToRoom(roomId)
  await client.connect()
  FakeSocket.last.receive(welcome)
  return client
}

it('walks to the room you joined, also after the server refuses a step', async () => {
  const client = await enter('studio')
  vi.advanceTimersByTime(STEP_MS * 2)
  FakeSocket.last.receive({ t: 'correct', x: 1, y: 0 })
  vi.advanceTimersByTime(STEP_MS * 20)
  expect(client.getSnapshot()).toMatchObject({
    self: { x: 5, y: 0 },
    selfRoom: 'studio',
    roomProblem: null,
  })
  expect(FakeSocket.last.sent.every((message) => message.dir === 'right')).toBe(true)
  client.disconnect()
})

it.each([
  ['private', 'locked'],
  ['gone', 'missing'],
])('stays in the office when the room is %s', async (roomId, problem) => {
  const client = await enter(roomId)
  vi.advanceTimersByTime(STEP_MS * 20)
  expect(client.getSnapshot()).toMatchObject({ self: { x: 0, y: 0 }, roomProblem: problem })
  client.disconnect()
})
