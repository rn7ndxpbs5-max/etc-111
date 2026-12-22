# Stage 1: Build frontend assets and bundle Node.js server
FROM node:22-alpine AS builder
WORKDIR /app

ARG VITE_PUBLIC_SITE_URL=https://etc-et.com
ARG VITE_STANDALONE_MODE=true
ENV VITE_PUBLIC_SITE_URL=$VITE_PUBLIC_SITE_URL
ENV VITE_STANDALONE_MODE=$VITE_STANDALONE_MODE

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

COPY . .
RUN npm run build && \
    npx esbuild server.ts \
      --bundle \
      --platform=node \
      --format=esm \
      --packages=external \
      --outfile=dist-server/server.mjs

# Stage 2: Minimal Google-independent production runtime (no devDependencies, non-root user)
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV UPLOAD_DIR=/data/uploads
ENV DATA_DIR=/data/logs
ENV STORAGE_BACKEND=local
ENV DISABLE_GOOGLE_AUTH_CHECK=true

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev --no-audit --no-fund; fi && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/db ./db
COPY --from=builder /app/scripts ./scripts

RUN mkdir -p /data/uploads /data/logs && \
    chown -R node:node /app /data && \
    chmod 700 /data/uploads /data/logs && \
    chmod +x /app/scripts/*.sh

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist-server/server.mjs"]
