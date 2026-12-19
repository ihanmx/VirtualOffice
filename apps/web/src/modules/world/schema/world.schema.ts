import { z } from 'zod'

/** `POST /world/token` (docs/api/world-contract.md). */
export const worldTokenSchema = z.object({
  token: z.string().min(1),
  expires_in: z.number().int().positive(),
})

const property = z.object({
  name: z.string(),
  value: z.union([z.string(), z.number(), z.boolean()]),
})

/**
 * The office map the world server sends on join — Tiled's JSON format (layers `walls`, `rooms`).
 * The server enforces it; the client draws it and uses it to predict / path-find.
 */
export const tiledMapSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  tilewidth: z.number().int().positive(),
  layers: z.array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('tilelayer'), name: z.string(), data: z.array(z.number()) }),
      z.object({
        type: z.literal('objectgroup'),
        name: z.string(),
        objects: z.array(
          z.object({
            name: z.string(),
            x: z.number(),
            y: z.number(),
            width: z.number(),
            height: z.number(),
            properties: z.array(property).optional(),
          }),
        ),
      }),
    ]),
  ),
})

/** One avatar from the world state. */
export const playerSchema = z.object({
  userId: z.string(),
  name: z.string(),
  role: z.string(),
  x: z.number().int(),
  y: z.number().int(),
  dir: z.string(),
  room: z.string(),
})

/** A recording running in a room (the recording notice). */
export const recordingSchema = z.object({
  room: z.string(),
  by: z.string(),
})

export const correctionSchema = z.object({
  x: z.number().int(),
  y: z.number().int(),
  seq: z.number().int(),
  reason: z.string(),
})
