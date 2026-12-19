import { Server } from '@colyseus/core'
import { WebSocketTransport } from '@colyseus/ws-transport'
import { loadOfficeMap, type OfficeMap } from './map/officeMap.ts'
import { OfficeRoom } from './rooms/OfficeRoom.ts'

/** Builds the world server (not listening yet) — shared by index.ts and the tests. */
export function createWorldServer(map: OfficeMap = loadOfficeMap()): Server {
  const server = new Server({ transport: new WebSocketTransport() })
  // One office room per organization; every member of it joins the same room.
  server.define('office', OfficeRoom, { map }).filterBy(['organizationId'])
  return server
}
