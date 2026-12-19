import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { z } from 'zod'
import type { OfficeStore } from '../offices/officeStore.ts'
import type { RecordingRegistry } from '../recordings/recordingRegistry.ts'

/**
 * Internal HTTP API for Laravel (not for browsers in production): office templates and each
 * organization's office settings. Every request needs `Authorization: Bearer <WORLD_INTERNAL_SECRET>`.
 * Runs on its own port so it can stay off the public network.
 *
 *   GET /templates                 → { data: [{ id, name, description, width, height, areas }] }
 *   GET /offices/{organizationId}  → { data: { template, rooms } }
 *   PUT /offices/{organizationId}  { template, rooms } → 204, applied live to the open office
 *   PUT    /offices/{organizationId}/recordings/{id}  { room, by } → 204, recording notice on
 *   DELETE /offices/{organizationId}/recordings/{id}               → 204, recording notice off
 */
const recordingBody = z.object({ room: z.string().max(64), by: z.string().min(1).max(120) })

export function createAdminServer(
  store: OfficeStore,
  recordings: RecordingRegistry,
  secret: string,
  options: { allowBrowser: boolean },
): Server {
  return createServer((request, response) => {
    // Development only: the browser mock API calls this directly.
    if (options.allowBrowser) {
      response.setHeader('Access-Control-Allow-Origin', request.headers.origin ?? '*')
      response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
      response.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS')
      if (request.method === 'OPTIONS') return send(response, 204)
    }
    if (request.headers.authorization !== `Bearer ${secret}`) {
      return send(response, 401, { message: 'Unauthorized' })
    }
    void route(store, recordings, request, response).catch(() =>
      send(response, 500, { message: 'Error' }),
    )
  })
}

async function route(
  store: OfficeStore,
  recordings: RecordingRegistry,
  request: IncomingMessage,
  response: ServerResponse,
) {
  const url = new URL(request.url ?? '/', 'http://internal')
  const office = url.pathname.match(/^\/offices\/([^/]+)$/)?.[1]
  const recording = url.pathname.match(/^\/offices\/([^/]+)\/recordings\/([^/]+)$/)

  if (recording) {
    const organizationId = decodeURIComponent(recording[1]!)
    const id = decodeURIComponent(recording[2]!)
    if (request.method === 'DELETE') {
      recordings.stop(organizationId, id)
      return send(response, 204)
    }
    if (request.method === 'PUT') {
      const body = recordingBody.safeParse(await readJson(request))
      if (!body.success) return send(response, 422, { message: 'room and by are required' })
      recordings.start(organizationId, { id, ...body.data })
      return send(response, 204)
    }
  }

  if (request.method === 'GET' && url.pathname === '/templates') {
    const data = [...store.templates.values()].map(
      ({ id, name, description, width, height, areas }) => ({
        id,
        name,
        description,
        width,
        height,
        areas,
      }),
    )
    return send(response, 200, { data })
  }
  if (office && request.method === 'GET') {
    return send(response, 200, { data: store.get(decodeURIComponent(office)) })
  }
  if (office && request.method === 'PUT') {
    const error = store.set(decodeURIComponent(office), await readJson(request))
    return error ? send(response, 422, { message: error }) : send(response, 204)
  }
  return send(response, 404, { message: 'Not found' })
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    size += (chunk as Buffer).length
    if (size > 256_000) throw new Error('Body too large')
    chunks.push(chunk as Buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return null
  }
}

function send(response: ServerResponse, status: number, body?: unknown) {
  response.writeHead(status, body ? { 'Content-Type': 'application/json' } : {})
  response.end(body ? JSON.stringify(body) : undefined)
}
