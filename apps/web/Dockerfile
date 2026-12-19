# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite inlines VITE_* variables at build time.
ARG VITE_APP_NAME="Virtual Office"
ARG VITE_API_BASE_URL=http://localhost:8000/api/v1
ARG VITE_WORLD_WS_URL=ws://localhost:4000
ARG VITE_LIVEKIT_URL=ws://localhost:7880
ENV VITE_APP_NAME=$VITE_APP_NAME \
    VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_WORLD_WS_URL=$VITE_WORLD_WS_URL \
    VITE_LIVEKIT_URL=$VITE_LIVEKIT_URL

RUN npm run build

# ---- Runtime stage ----
FROM nginx:1.29-alpine AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
