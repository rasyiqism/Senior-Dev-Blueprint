# syntax=docker/dockerfile:1
# Prebuilt-image baseline for the Vite/Vue scaffold.
# Build once in CI, push to registry (tag + digest), deploy by pulling the image.
# Do NOT build on production/VPS servers.

FROM oven/bun:1 AS build
WORKDIR /app

# Install deps first (better layer cache). Frozen lockfile required in CI.
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

COPY . .
# Build-time public env (VITE_*) must be passed as build args when needed.
# Never bake secrets into the image.
ARG VITE_API_BASE_URL
ARG VITE_APP_NAME
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}

RUN bun run build

# Runtime: serve static dist. Replace with a Bun/Elysia server image when you add an API.
FROM nginx:1.27-alpine AS runtime
WORKDIR /usr/share/nginx/html

# Minimal security hardening.
RUN addgroup -S app && adduser -S app -G app \
  && printf 'server {\n  listen 3000;\n  server_name _;\n  root /usr/share/nginx/html;\n  index index.html;\n  location /healthz { return 200 "ok"; add_header Content-Type text/plain; }\n  location / { try_files $uri $uri/ /index.html; }\n}\n' > /etc/nginx/conf.d/default.conf \
  && chown -R app:app /usr/share/nginx/html /var/cache/nginx /var/run /etc/nginx/conf.d

EXPOSE 3000
USER app
COPY --from=build /app/dist ./

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
