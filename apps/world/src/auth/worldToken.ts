import { jwtVerify } from 'jose'
import { z } from 'zod'
import { ROLES } from '../map/officeMap.ts'

/**
 * The world token: a short-lived HS256 JWT issued by Laravel (`POST /world/token`) for one user in
 * one organization (SRS §10: Laravel issues scoped, short-lived tokens). The world server trusts
 * nothing else from the client.
 */
const claimsSchema = z.object({
  sub: z.string().min(1),
  name: z.string().min(1),
  org: z.string().min(1),
  role: z.enum(ROLES),
})

export type WorldIdentity = z.infer<typeof claimsSchema>

export async function verifyWorldToken(
  token: string,
  secret: string,
  issuer?: string,
): Promise<WorldIdentity> {
  const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
    algorithms: ['HS256'],
    audience: 'world',
    ...(issuer ? { issuer } : {}),
    requiredClaims: ['exp'],
  })
  return claimsSchema.parse(payload)
}
