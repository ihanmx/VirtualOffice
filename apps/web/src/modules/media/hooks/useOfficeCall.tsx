import { useMutation } from '@tanstack/react-query'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { env } from '@/config/env'
import { useSession } from '@/modules/auth'
import type { CallControl, CallControlsProps } from '@/shared/components/molecules'
import type { CallParticipant } from '@/shared/types/office'
import { mediaApi } from '../api/media.api'
import { VideoTrack } from '../components/VideoTrack/VideoTrack'
import type { MediaSession, MediaSnapshot } from '../utils/MediaSession'

const GRADIENTS = [
  'bg-linear-to-br from-brand-via to-brand-night',
  'bg-linear-to-br from-success to-brand-night',
  'bg-linear-to-br from-brand-from to-brand-night',
  'bg-linear-to-br from-warning to-brand-night',
]

const IDLE: MediaSnapshot = {
  status: 'idle',
  mic: false,
  camera: false,
  screen: false,
  peers: new Map(),
  error: null,
}
const idle = () => IDLE
const noSubscription = () => () => {}

/**
 * The office call: connects to LiveKit with a token from the API, listens to / watches only your
 * audience (from the world: same meeting room or nearby), and gives the page the call tiles and the
 * toolbar state. Without a media server the tiles still show who you're with (initials).
 */
export function useOfficeCall(
  audience: { userId: string; name: string }[],
  workspaceId: string | null,
  /** Meeting room id; "" = the open area (proximity voice). A new room is a new LiveKit room. */
  roomId: string,
  /** A guest (no account): their display name; tokens come from the guest endpoints. */
  guest?: { name: string },
) {
  const { user } = useSession()
  const [session, setSession] = useState<MediaSession | null>(null)
  const isGuest = !!guest

  // livekit-client is loaded only when the office opens (its own chunk, not the main bundle).
  useEffect(() => {
    if (!workspaceId) return
    let active = true
    let current: MediaSession | null = null
    const token = isGuest
      ? mediaApi.guestToken(workspaceId)
      : mediaApi.token(workspaceId, roomId || null)
    void Promise.all([import('../utils/MediaSession'), token])
      .then(([{ MediaSession: Session }, { token, url }]) => {
        if (!active) return
        current = new Session()
        setSession(current)
        return current.connect(url ?? env.livekitUrl, token)
      })
      .catch(() => undefined)
    return () => {
      active = false
      current?.disconnect()
      setSession(null)
    }
  }, [workspaceId, roomId, isGuest])

  /** The meeting room where your hand is up ("" = down); walking out lowers it here. */
  const [handRoom, setHandRoom] = useState('')
  const hand = !!roomId && handRoom === roomId
  const raiseHand = useMutation({
    mutationFn: (raised: boolean) =>
      isGuest
        ? mediaApi.guestHand(workspaceId ?? '', roomId, raised)
        : mediaApi.hand(workspaceId ?? '', roomId, raised),
    onMutate: (raised) => setHandRoom(raised ? roomId : ''),
    onError: (_error, raised) => setHandRoom(raised ? '' : roomId),
    // The hand button spins, then shows up / down; a failure becomes a notice.
    meta: { pending: false, success: false },
  })

  const ids = audience.map((person) => person.userId).join(',')
  useEffect(() => {
    session?.setAudience(ids ? ids.split(',') : [])
  }, [session, ids])

  const media = useSyncExternalStore(
    session?.subscribe ?? noSubscription,
    session?.getSnapshot ?? idle,
  )

  const call: CallParticipant[] = [
    {
      id: 'you',
      name: guest?.name ?? user?.name ?? '',
      isYou: true,
      gradient: GRADIENTS[0]!,
      muted: !media.mic,
      hand,
      video: media.localCamera ? <VideoTrack track={media.localCamera} mirror /> : undefined,
    },
    ...audience.map((person, index): CallParticipant => {
      const peer = media.peers.get(person.userId)
      const track = peer?.screen ?? peer?.camera
      return {
        id: person.userId,
        name: person.name,
        gradient: GRADIENTS[(index + 1) % GRADIENTS.length]!,
        speaking: peer?.speaking,
        muted: peer ? peer.micMuted : undefined,
        hand: peer?.hand,
        video: track ? <VideoTrack track={track} /> : undefined,
      }
    }),
  ]

  const offline = media.status !== 'connected'
  const controls: Omit<CallControlsProps, 'onLeave'> = {
    state: { mic: media.mic, camera: media.camera, screen: media.screen, hand },
    // Hands go up in meeting rooms only.
    disabled: { mic: offline, camera: offline, screen: offline, record: true, hand: !roomId },
    pending: { hand: raiseHand.isPending },
    onToggle: (control: CallControl, on: boolean) => {
      if (control === 'hand' && workspaceId && roomId) raiseHand.mutate(on)
      if (control === 'mic') void session?.setMic(on)
      if (control === 'camera') void session?.setCamera(on)
      if (control === 'screen') void session?.setScreen(on)
    },
  }

  return {
    call,
    controls,
    status: media.status,
    error: media.error ?? raiseHand.error?.message ?? null,
  }
}
