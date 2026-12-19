/**
 * World module public API: the live 2D office (PixiJS) connected to the authoritative world server
 * (apps/world, Colyseus). Contract: docs/api/world-contract.md.
 */
export { WorldStatusBadge } from './components/WorldStatusBadge'
export { useLiveOffice } from './hooks/useLiveOffice'
export type { WorldStatus } from './types/world.types'
