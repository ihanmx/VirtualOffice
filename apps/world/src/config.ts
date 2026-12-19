/** Runtime settings from the environment (see apps/world/README.md). */

const production = process.env.NODE_ENV === 'production'

/** Development only: the browser mock API signs world tokens with the same value. */
export const DEV_WORLD_SECRET = 'cirvo-world-dev-secret'

function secret(): string {
  const value = process.env.WORLD_JWT_SECRET
  if (value) return value
  if (production) throw new Error('WORLD_JWT_SECRET is required in production')
  return DEV_WORLD_SECRET
}

export const config = Object.freeze({
  port: Number(process.env.WORLD_PORT ?? 4000),
  /** HS256 secret shared with Laravel, which issues the world tokens. */
  jwtSecret: secret(),
  /** Token `iss` expected (Laravel APP_URL); unset = not checked. */
  jwtIssuer: process.env.WORLD_JWT_ISSUER || undefined,
})
