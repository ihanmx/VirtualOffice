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

# WORLD_JWT_SECRET is required in production (shared with Laravel, which issues world tokens).
ENV WORLD_PORT=4000
EXPOSE 4000
USER node
CMD ["node", "dist/index.js"]
