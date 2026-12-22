import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'
import { env } from '@/config/env'
import { useSession } from '@/modules/auth'
import type { OfficeSnapshot } from '@/shared/types/office'
import { worldApi, type Workspace } from '../api/world.api'
import { LazyOfficeWorld, type OfficeWorldHandle } from '../components/OfficeWorld'
import { RoomNotice } from '../components/RoomNotice'
import type { WorldSnapshot } from '../types/world.types'
import { ROOM_PARAM } from '../utils/officeAddress'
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
  roomProblem: null,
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

  // The organization's offices (workspaces): the one in `?office=`, else the first. Switching
  // changes the address, so a refresh or a shared link opens the same office. Joining a session
  // (`?room=`) opens the office that has its room.
  const workspaces = useQuery({
    queryKey: ['workspaces', organizationId],
    queryFn: () => worldApi.workspaces(),
    enabled: !!organizationId,
    staleTime: 5 * 60_000,
  })
  const [searchParams, setSearchParams] = useSearchParams()
  const chosen = searchParams.get('office')
  const wantedRoom = guest ? null : searchParams.get(ROOM_PARAM)
  const list = workspaces.data ?? []
  const roomIn = (item: Workspace) => item.rooms?.find((room) => room.id === wantedRoom)
  const workspaceId =
    guest?.workspaceId ??
    (list.find(roomIn) ?? list.find((item) => item.id === chosen) ?? list[0])?.id
  const chooseOffice = (id: string) =>
    setSearchParams(
      (params) => {
        params.set('office', id)
        params.delete(ROOM_PARAM)
        return params
      },
      { replace: true },
    )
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

  useEffect(() => {
    if (client && wantedRoom) client.goToRoom(wantedRoom)
  }, [client, wantedRoom])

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
    /** Joining a session could not take you to its room. */
    notice: snapshot.roomProblem ? (
      <RoomNotice
        problem={snapshot.roomProblem}
        room={snapshot.map?.rooms.find((item) => item.id === wantedRoom)?.name}
      />
    ) : undefined,
    scene:
      map && client ? (
        <LazyOfficeWorld ref={handle} client={client} snapshot={snapshot} />
      ) : undefined,
    /** Members: pick which office to be in (only shown with more than one). */
    officePicker: guest
      ? undefined
      : {
          offices: list.map((item) => ({ id: item.id, name: item.name })),
          value: workspaceId ?? '',
          onChange: chooseOffice,
        },
    resetView: () => handle.current?.resetView(),
    zoomBy: (factor: number) => handle.current?.zoomBy(factor),
  }
}
