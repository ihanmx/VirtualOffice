/** Runtime settings from the environment (see apps/world/README.md). */

const production = process.env.NODE_ENV === 'production'

/** Development only: the browser mock API signs world tokens with the same value. */
export const DEV_WORLD_SECRET = 'cirvo-world-dev-secret'
/** Development only: the browser mock API calls the internal API with it. */
export const DEV_INTERNAL_SECRET = 'cirvo-world-internal-dev-secret'

function required(name: string, devDefault: string): string {
  const value = process.env[name]
  if (value) return value
  if (production) throw new Error(`${name} is required in production`)
  return devDefault
}

export const config = Object.freeze({
  production,
  port: Number(process.env.WORLD_PORT ?? 4000),
  /** Internal API for Laravel (office settings). Keep it off the public network. */
  adminPort: Number(process.env.WORLD_ADMIN_PORT ?? 4001),
  /** HS256 secret shared with Laravel, which issues the world tokens. */
  jwtSecret: required('WORLD_JWT_SECRET', DEV_WORLD_SECRET),
  /** Token `iss` expected (Laravel APP_URL); unset = not checked. */
  jwtIssuer: process.env.WORLD_JWT_ISSUER || undefined,
  /** Bearer secret Laravel uses on the internal API. */
  internalSecret: required('WORLD_INTERNAL_SECRET', DEV_INTERNAL_SECRET),
  /** Where the last office settings are kept between restarts. */
  dataFile: process.env.WORLD_DATA_FILE ?? 'data/offices.json',
})
