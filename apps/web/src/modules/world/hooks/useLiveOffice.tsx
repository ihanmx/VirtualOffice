import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { env } from '@/config/env'
import { useSession } from '@/modules/auth'
import type { OfficeSnapshot } from '@/shared/types/office'
import { worldApi } from '../api/world.api'
import { LazyOfficeWorld, type OfficeWorldHandle } from '../components/OfficeWorld'
import type { WorldSnapshot } from '../types/world.types'
import { audienceOf } from '../utils/proximity'
import { roomAt } from '../utils/worldMap'
import { WorldClient } from '../utils/WorldClient'

const IDLE: WorldSnapshot = {
  status: 'connecting',
  map: null,
  players: [],
  selfId: null,
  self: null,
  selfRoom: null,
}
const idle = () => IDLE

const noSubscription = () => () => {}

/**
 * The live virtual office for the office pages: connects to the world server, and returns the
 * office data with the real online list and your room, plus the canvas to show.
 * While the world server can't be reached, `scene` is undefined (the page keeps the picture) and
 * `base` data is shown.
 */
export function useLiveOffice(
  base: OfficeSnapshot,
  /** A guest (no account): the office of their link, entered with guest tokens. */
  guest?: { workspaceId: string; organizationName: string },
) {
  const session = useSession()
  const organizationName = guest ? guest.organizationName : session.organization?.name
  const role = guest ? 'guest' : session.role
  const handle = useRef<OfficeWorldHandle>(null)
  const organizationId = guest ? undefined : session.organization?.id

  // The organization's first office (workspace); the backend allows several.
  const workspaces = useQuery({
    queryKey: ['workspaces', organizationId],
    queryFn: () => worldApi.workspaces(),
    enabled: !!organizationId,
    staleTime: 5 * 60_000,
  })
  const workspaceId = guest?.workspaceId ?? workspaces.data?.[0]?.id
  const isGuest = !!guest

  const client = useMemo(
    () =>
      workspaceId && role
        ? new WorldClient({
            workspaceId,
            role,
            getConnection: () =>
              (isGuest ? worldApi.guestToken(workspaceId) : worldApi.token(workspaceId)).then(
                ({ token, url }) => ({ token, url: env.worldWsUrl ?? url }),
              ),
          })
        : null,
    [workspaceId, role, isGuest],
  )

  useEffect(() => {
    if (!client) return
    void client.connect()
    return () => client.disconnect()
  }, [client])

  const snapshot = useSyncExternalStore(
    client?.subscribe ?? noSubscription,
    client?.getSnapshot ?? idle,
  )
  const map = snapshot.status === 'connected' ? snapshot.map : null

  const office = useMemo((): OfficeSnapshot => {
    const name = organizationName ?? base.name
    if (!map) return { ...base, name }
    const roomName = (id: string) => map.rooms.find((room) => room.id === id)?.name
    return {
      ...base,
      name,
      currentRoom: snapshot.selfRoom ?? base.currentRoom,
      onlineCount: snapshot.players.length,
      online: snapshot.players.map((player) => ({
        name: player.name,
        place: roomName(player.room) ?? '—',
      })),
      rooms: map.rooms.map((room) => room.name),
    }
  }, [base, map, organizationName, snapshot.players, snapshot.selfRoom])

  /** People in your call now (same meeting room, or nearby in open space). */
  const audience = useMemo(() => {
    const ids = new Set(audienceOf(snapshot.players, snapshot.selfId))
    return snapshot.players
      .filter((player) => ids.has(player.userId))
      .map((player) => ({ userId: player.userId, name: player.name }))
  }, [snapshot.players, snapshot.selfId])

  /** The room you are in (server-side id; "" = open space). */
  const selfRoomId = map && snapshot.self ? (roomAt(map, snapshot.self)?.id ?? '') : ''
  const room = useMemo(
    () => ({ id: selfRoomId, name: snapshot.selfRoom ?? '' }),
    [selfRoomId, snapshot.selfRoom],
  )

  return {
    workspaceId: workspaceId ?? null,
    office,
    audience,
    room,
    status: snapshot.status,
    scene:
      map && client ? (
        <LazyOfficeWorld ref={handle} client={client} snapshot={snapshot} />
      ) : undefined,
    resetView: () => handle.current?.resetView(),
    zoomBy: (factor: number) => handle.current?.zoomBy(factor),
  }
}
