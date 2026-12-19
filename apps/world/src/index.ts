import { config } from './config.ts'
import { createWorldServer } from './server.ts'

const server = createWorldServer()
await server.listen(config.port)
console.log(`World server listening on ws://localhost:${config.port}`)
