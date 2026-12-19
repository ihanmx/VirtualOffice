# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Runtime stage ----
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY maps ./maps
# Office settings are kept here between restarts (mount a volume in production).
RUN mkdir -p data && chown node:node data

# WORLD_JWT_SECRET and WORLD_INTERNAL_SECRET are required in production (shared with Laravel).
ENV WORLD_PORT=4000 WORLD_ADMIN_PORT=4001
# 4000: WebSocket for browsers. 4001: internal API for Laravel only (do not expose publicly).
EXPOSE 4000 4001
USER node
CMD ["node", "dist/index.js"]
