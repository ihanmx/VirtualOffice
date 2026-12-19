import type { Server } from '@colyseus/core'
import { Client, type Room } from '@colyseus/sdk'
import { SignJWT } from 'jose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { config } from '../config.ts'
import { MIN_STEP_MS } from '../movement.ts'
import { loadTemplates } from '../map/officeMap.ts'
import { OfficeStore } from '../offices/officeStore.ts'
import { RecordingRegistry } from '../recordings/recordingRegistry.ts'
import { createWorldServer } from '../server.ts'

const PORT = 4100 + Math.floor(Math.random() * 800)
let server: Server
const store = new OfficeStore(loadTemplates())
const recordings = new RecordingRegistry()
const rooms: Room[] = []

beforeAll(async () => {
  server = createWorldServer(store, recordings)
  await server.listen(PORT)
})

afterAll(async () => {
  await Promise.all(rooms.map((room) => room.leave().catch(() => {})))
  await server.gracefullyShutdown(false)
})

/** A world token like Laravel issues (HS256, aud "world", short-lived). */
function token(claims: { sub: string; name: string; org: string; role: string }, expiresIn = '5m') {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience('world')
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(new TextEncoder().encode(config.jwtSecret))
}

async function join(sub: string, role: string, org = 'org-hq', tokenOrg = org) {
  const client = new Client(`ws://localhost:${PORT}`)
  const room = await client.joinOrCreate('office', {
    organizationId: org,
    token: await token({ sub, name: sub, org: tokenOrg, role }),
  })
  rooms.push(room)
  await until(() => room.state.players?.size > 0)
  return room
}

async function until(check: () => boolean, ms = 3000) {
  const start = Date.now()
  while (!check()) {
    if (Date.now() - start > ms) throw new Error('Timed out waiting')
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
}

const me = (room: Room) => room.state.players.get(room.sessionId)
const pause = () => new Promise((resolve) => setTimeout(resolve, MIN_STEP_MS + 20))

describe('office room', () => {
  it('shows members of the same organization to each other, with the map on join', async () => {
    const maps: unknown[] = []
    const client = new Client(`ws://localhost:${PORT}`)
    const a = await client.joinOrCreate('office', {
      organizationId: 'org-a',
      token: await token({ sub: 'u1', name: 'Nour', org: 'org-a', role: 'student' }),
    })
    a.onMessage('map', (map) => maps.push(map))
    rooms.push(a)
    const b = await join('u2', 'mentor', 'org-a')

    await until(() => a.state.players.size === 2 && b.state.players.size === 2)
    await until(() => maps.length > 0)
    expect(maps[0]).toMatchObject({ width: 40, height: 24 })
  })

  it('keeps organizations apart (one room per organization)', async () => {
    const hq = await join('u3', 'student', 'org-b')
    const other = await join('u4', 'student', 'org-c')
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(hq.roomId).not.toBe(other.roomId)
    expect(hq.state.players.size).toBe(1)
  })

  it('moves on a legal step and corrects an illegal one', async () => {
    const room = await join('u5', 'student', 'org-d')
    const corrections: { reason: string }[] = []
    room.onMessage('correction', (c) => corrections.push(c))
    const start = { x: me(room).x, y: me(room).y }

    room.send('step', { x: start.x + 1, y: start.y, seq: 1 })
    await until(() => me(room).x === start.x + 1)
    expect(me(room).dir).toBe('right')

    await pause()
    room.send('step', { x: start.x + 5, y: start.y, seq: 2 }) // a jump
    await until(() => corrections.length === 1)
    expect(corrections[0]).toMatchObject({ seq: 2, reason: 'not_adjacent', x: start.x + 1 })
  })

  it('refuses a student entering the restricted Mentor desks (SRS §13.4)', async () => {
    const room = await join('u6', 'student', 'org-e')
    const corrections: { reason: string }[] = []
    room.onMessage('correction', (c) => corrections.push(c))
    // Walk to the doorway (29, 15) through the lobby, then try to step in.
    let seq = 0
    const walk = async (x: number, y: number) => {
      room.send('step', { x, y, seq: ++seq })
      await until(() => me(room).x === x && me(room).y === y)
      await pause()
    }
    while (me(room).y !== 12) await walk(me(room).x, me(room).y + Math.sign(12 - me(room).y))
    while (me(room).x !== 29) await walk(me(room).x + Math.sign(29 - me(room).x), 12)
    for (const y of [13, 14, 15]) await walk(29, y)

    room.send('step', { x: 29, y: 16, seq: ++seq })
    await until(() => corrections.length === 1)
    expect(corrections[0]).toMatchObject({ reason: 'restricted_room', x: 29, y: 15 })
    expect(me(room).room).toBe('')
  })

  it('rejects joins without a valid token for that organization', async () => {
    const client = new Client(`ws://localhost:${PORT}`)
    await expect(client.joinOrCreate('office', { organizationId: 'org-f' })).rejects.toThrow()
    await expect(join('u7', 'student', 'org-f', 'org-other')).rejects.toThrow()
    const expired = await token({ sub: 'u8', name: 'x', org: 'org-f', role: 'student' }, '-1m')
    await expect(
      client.joinOrCreate('office', { organizationId: 'org-f', token: expired }),
    ).rejects.toThrow()
  })

  it('keeps one avatar per person: a second tab replaces the first', async () => {
    const first = await join('u9', 'student', 'org-g')
    let leftCode = 0
    first.onLeave((code) => (leftCode = code))
    const second = await join('u9', 'student', 'org-g')
    await until(() => leftCode === 4000)
    await until(() => second.state.players.size === 1)
  })

  it('applies an organization’s saved office live: new map to everyone inside', async () => {
    const room = await join('u10', 'student', 'org-h')
    const maps: { width: number }[] = []
    room.onMessage('map', (map) => maps.push(map))
    expect(
      store.set('org-h', {
        template: 'bootcamp',
        rooms: [{ area: 'classroom-a', name: 'Frontend cohort', access: 'public' }],
      }),
    ).toBeNull()
    await until(() => maps.some((map) => map.width === 48))
    // Another organization keeps its own office.
    expect(store.get('org-a').template).toBe('small-team')
    expect(
      store.set('org-h', {
        template: 'bootcamp',
        rooms: [{ area: 'nope', name: 'X1', access: 'public' }],
      }),
    ).toMatch(/not in template/)
  })

  it('shows a running recording to its organization only, and clears it on stop', async () => {
    const room = await join('u11', 'student', 'org-r')
    const other = await join('u12', 'student', 'org-s')
    recordings.start('org-r', { id: 'rec-1', room: 'studio-b', by: 'Sara' })
    await until(() => room.state.recordings?.get('rec-1')?.room === 'studio-b')
    expect(other.state.recordings.size).toBe(0)
    recordings.stop('org-r', 'rec-1')
    await until(() => room.state.recordings.size === 0)
  })
})
