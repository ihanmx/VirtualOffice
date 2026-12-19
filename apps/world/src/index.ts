import { config } from './config.ts'
import { createAdminServer } from './internal/adminServer.ts'
import { loadTemplates } from './map/officeMap.ts'
import { OfficeStore } from './offices/officeStore.ts'
import { RecordingRegistry } from './recordings/recordingRegistry.ts'
import { createWorldServer } from './server.ts'

const store = new OfficeStore(loadTemplates(), config.dataFile)
const recordings = new RecordingRegistry()

const server = createWorldServer(store, recordings)
await server.listen(config.port)
console.log(`World server listening on ws://localhost:${config.port}`)

createAdminServer(store, recordings, config.internalSecret, {
  allowBrowser: !config.production,
}).listen(config.adminPort, () =>
  console.log(`Internal API (Laravel) on http://localhost:${config.adminPort}`),
)
