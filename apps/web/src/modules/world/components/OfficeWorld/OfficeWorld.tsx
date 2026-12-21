import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { WorldSnapshot } from '../../types/world.types'
import { OfficeRenderer } from '../../utils/OfficeRenderer'
import { STEP_MS, type WorldClient } from '../../utils/WorldClient'

export interface OfficeWorldHandle {
  resetView: () => void
  /** > 1 zooms in, < 1 zooms out. */
  zoomBy: (factor: number) => void
}

export interface OfficeWorldProps {
  client: WorldClient
  snapshot: WorldSnapshot
  /** Gives the page "Reset view". */
  ref?: Ref<OfficeWorldHandle>
}

const DIRECTIONS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
}

/** Typing in a field or using a dialog must not move the avatar. */
function ignoreKeys(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null
  return (
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    !!target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')
  )
}

/**
 * The live 2D office: PixiJS canvas, WASD / arrow keys (hold to keep walking), click a tile to walk
 * there, drag to pan, wheel / pinch to zoom.
 */
export function OfficeWorld({ client, snapshot, ref }: OfficeWorldProps) {
  const { t } = useTranslation()
  const hostRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<OfficeRenderer | null>(null)
  const latest = useRef(snapshot)

  // Create the canvas once; Pixi's init is async, so unmounting early must not leak it.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    void OfficeRenderer.create(host, (tile) => client.goTo(tile)).then((renderer) => {
      if (disposed) {
        renderer.destroy()
        return
      }
      rendererRef.current = renderer
      const { map, players, selfId, self } = latest.current
      if (map) renderer.setMap(map)
      renderer.setPlayers(players, selfId, self)
    })
    return () => {
      disposed = true
      rendererRef.current?.destroy()
      rendererRef.current = null
    }
  }, [client])

  // Redraw the map only when it changes (not on every movement).
  const map = snapshot.map
  useEffect(() => {
    if (map) rendererRef.current?.setMap(map)
  }, [map])

  useEffect(() => {
    latest.current = snapshot
    rendererRef.current?.setPlayers(snapshot.players, snapshot.selfId, snapshot.self)
  }, [snapshot])

  useImperativeHandle(
    ref,
    () => ({
      resetView: () => rendererRef.current?.resetView(),
      zoomBy: (factor) => rendererRef.current?.zoomBy(factor),
    }),
    [],
  )

  // Keyboard: step at once, then keep stepping at walking pace while the key is held.
  useEffect(() => {
    const held: string[] = []
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      const direction = DIRECTIONS[key]
      if (!direction || ignoreKeys(event)) return
      event.preventDefault() // arrows must not scroll the page
      if (!held.includes(key)) {
        held.push(key)
        client.step(...direction)
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      const index = held.indexOf(key)
      if (index >= 0) held.splice(index, 1)
    }
    const release = () => held.splice(0)
    const timer = setInterval(() => {
      const key = held.at(-1)
      if (key) client.step(...DIRECTIONS[key]!)
    }, STEP_MS)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', release)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', release)
    }
  }, [client])

  return (
    <div
      ref={hostRef}
      role="application"
      aria-label={t('world.canvasLabel')}
      className="absolute inset-0 cursor-pointer overflow-hidden"
    />
  )
}
