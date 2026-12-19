import type { Track } from 'livekit-client'
import { useEffect, useRef } from 'react'

/** A LiveKit video track in a <video> element (attached while mounted). */
export function VideoTrack({ track, mirror = false }: { track: Track; mirror?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    track.attach(element)
    return () => {
      track.detach(element)
    }
  }, [track])
  return (
    <video
      ref={ref}
      muted
      playsInline
      autoPlay
      className="absolute inset-0 size-full object-cover"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
    />
  )
}
