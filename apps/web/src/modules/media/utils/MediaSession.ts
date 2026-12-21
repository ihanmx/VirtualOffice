import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type Participant,
  type RemoteTrack,
} from 'livekit-client'

export type MediaStatus = 'idle' | 'connecting' | 'connected' | 'offline'

export interface MediaPeer {
  identity: string
  speaking: boolean
  micMuted: boolean
  /** Subscribed video tracks (only for people in your audience). */
  camera?: Track
  screen?: Track
  /** Raised hand, as the server marks it on the participant (meeting rooms). */
  hand: boolean
}

/**
 * The backend sets a raised hand on the LiveKit participant (attributes or metadata JSON); the exact
 * key isn't documented, so the common spellings are accepted.
 */
function handRaised(participant: Participant): boolean {
  const attributes = participant.attributes ?? {}
  if (['hand', 'hand_raised', 'raised'].some((key) => attributes[key] === 'true')) return true
  try {
    const meta = JSON.parse(participant.metadata || '{}') as Record<string, unknown>
    return meta.hand === true || meta.hand_raised === true || meta.raised === true
  } catch {
    return false
  }
}

export interface MediaSnapshot {
  status: MediaStatus
  mic: boolean
  camera: boolean
  screen: boolean
  /** Your own camera, for the "You" tile. */
  localCamera?: Track
  peers: Map<string, MediaPeer>
  /** Last device / permission problem, e.g. the camera was blocked. */
  error: string | null
}

/**
 * One LiveKit connection for the office (SRS FR-VO-04/05/07). Everyone in the organization is in
 * the same LiveKit room, but you only SUBSCRIBE to the people in your audience (same meeting room,
 * or nearby in open space) — that is proximity audio, and it saves bandwidth.
 */
export class MediaSession {
  private readonly room = new Room({ adaptiveStream: true, dynacast: true })
  private audience = new Set<string>()
  private readonly listeners = new Set<() => void>()
  private readonly audio = new Map<string, HTMLMediaElement[]>()
  private snapshot: MediaSnapshot = {
    status: 'idle',
    mic: false,
    camera: false,
    screen: false,
    peers: new Map(),
    error: null,
  }

  constructor() {
    const refresh = () => this.refresh()
    this.room
      .on(RoomEvent.ParticipantConnected, () => this.applyAudience())
      .on(RoomEvent.TrackPublished, () => this.applyAudience())
      .on(RoomEvent.ParticipantDisconnected, refresh)
      .on(RoomEvent.TrackSubscribed, (track: RemoteTrack, _pub, participant: Participant) => {
        if (track.kind === Track.Kind.Audio) this.playAudio(participant.identity, track)
        refresh()
      })
      .on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        track.detach().forEach((element) => element.remove())
        refresh()
      })
      .on(RoomEvent.ActiveSpeakersChanged, refresh)
      .on(RoomEvent.ParticipantMetadataChanged, refresh)
      .on(RoomEvent.ParticipantAttributesChanged, refresh)
      .on(RoomEvent.TrackMuted, refresh)
      .on(RoomEvent.TrackUnmuted, refresh)
      .on(RoomEvent.LocalTrackPublished, refresh)
      .on(RoomEvent.LocalTrackUnpublished, refresh)
      .on(RoomEvent.MediaDevicesError, (error: Error) => this.update({ error: error.message }))
      .on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) =>
        this.update({
          status:
            state === ConnectionState.Connected
              ? 'connected'
              : state === ConnectionState.Disconnected
                ? 'offline'
                : 'connecting',
        }),
      )
  }

  getSnapshot = (): MediaSnapshot => this.snapshot

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  async connect(url: string, token: string): Promise<void> {
    this.update({ status: 'connecting' })
    try {
      await this.room.connect(url, token, { autoSubscribe: false })
      this.applyAudience()
    } catch {
      this.update({ status: 'offline' })
    }
  }

  disconnect(): void {
    void this.room.disconnect()
    this.audio.forEach((elements) => elements.forEach((element) => element.remove()))
    this.audio.clear()
  }

  /** Subscribe to the people in your audience, unsubscribe from everyone else. */
  setAudience(userIds: string[]): void {
    this.audience = new Set(userIds)
    this.applyAudience()
  }

  async setMic(on: boolean) {
    await this.local((p) => p.setMicrophoneEnabled(on))
  }

  async setCamera(on: boolean) {
    await this.local((p) => p.setCameraEnabled(on))
  }

  async setScreen(on: boolean) {
    await this.local((p) => p.setScreenShareEnabled(on))
  }

  private async local(action: (participant: Room['localParticipant']) => Promise<unknown>) {
    if (this.room.state !== ConnectionState.Connected) return
    try {
      // A user gesture: also allowed to start audio playback (browser autoplay rules).
      await this.room.startAudio()
      await action(this.room.localParticipant)
      this.update({ error: null })
    } catch (error) {
      this.update({ error: error instanceof Error ? error.message : String(error) })
    }
    this.refresh()
  }

  private applyAudience(): void {
    this.room.remoteParticipants.forEach((participant) => {
      const wanted = this.audience.has(participant.identity)
      participant.trackPublications.forEach((publication) => {
        if (publication.isSubscribed !== wanted) publication.setSubscribed(wanted)
      })
    })
    this.refresh()
  }

  private playAudio(identity: string, track: RemoteTrack): void {
    const element = track.attach()
    element.hidden = true
    document.body.append(element)
    this.audio.set(identity, [...(this.audio.get(identity) ?? []), element])
  }

  private refresh(): void {
    const local = this.room.localParticipant
    const peers = new Map<string, MediaPeer>()
    this.room.remoteParticipants.forEach((participant) => {
      const track = (source: Track.Source) => {
        const publication = participant.getTrackPublication(source)
        return publication?.isSubscribed && !publication.isMuted ? publication.track : undefined
      }
      peers.set(participant.identity, {
        identity: participant.identity,
        speaking: participant.isSpeaking,
        micMuted: !participant.isMicrophoneEnabled,
        camera: track(Track.Source.Camera),
        screen: track(Track.Source.ScreenShare),
        hand: handRaised(participant),
      })
    })
    this.update({
      mic: local.isMicrophoneEnabled,
      camera: local.isCameraEnabled,
      screen: local.isScreenShareEnabled,
      localCamera: local.getTrackPublication(Track.Source.Camera)?.track,
      peers,
    })
  }

  private update(patch: Partial<MediaSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }
}
