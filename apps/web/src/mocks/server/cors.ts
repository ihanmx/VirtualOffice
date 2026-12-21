import { http, HttpResponse } from 'msw'
import { env } from '@/config/env'
import { ORGANIZATION_HEADER } from './organizationHeader'

/**
 * What Laravel's `config/cors.php` must send for this app (docs/api/auth-contract.md):
 * the exact app origin (never `*`) and `supports_credentials`, or browsers drop the session cookie.
 */
export function corsHeaders(request: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': request.headers.get('origin') ?? window.location.origin,
    'Access-Control-Allow-Credentials': 'true',
  }
}

const ALLOWED_HEADERS = [
  'Accept',
  'Authorization',
  'Content-Type',
  'X-Requested-With',
  'X-XSRF-TOKEN',
  ORGANIZATION_HEADER,
].join(', ')

/** JSON (or empty) response with the CORS headers. */
export function reply(
  request: Request,
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  const init = { status, headers: { ...corsHeaders(request), ...headers } }
  return body === null ? new HttpResponse(null, init) : HttpResponse.json(body, init)
}

/** Preflight for every API route (and the CSRF cookie route). */
export const corsHandlers = [
  http.options(`${new URL(env.apiBaseUrl).origin}/*`, ({ request }) =>
    reply(request, null, 204, {
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': ALLOWED_HEADERS,
    }),
  ),
]
