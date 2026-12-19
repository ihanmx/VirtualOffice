import { Server } from '@colyseus/core'
import { WebSocketTransport } from '@colyseus/ws-transport'
import { loadTemplates } from './map/officeMap.ts'
import { OfficeStore } from './offices/officeStore.ts'
import { RecordingRegistry } from './recordings/recordingRegistry.ts'
import { OfficeRoom } from './rooms/OfficeRoom.ts'

/** Builds the world server (not listening yet) — shared by index.ts and the tests. */
export function createWorldServer(
  store = new OfficeStore(loadTemplates()),
  recordings = new RecordingRegistry(),
): Server {
  const server = new Server({ transport: new WebSocketTransport(), greet: false })
  // One office room per organization, built from that organization's settings.
  server.define('office', OfficeRoom, { store, recordings }).filterBy(['organizationId'])
  return server
}
