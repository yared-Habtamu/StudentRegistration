FROM oven/bun:1.5-alpine AS deps
WORKDIR /app
COPY deploy/worker/package.json ./package.json
RUN bun install --production --no-save

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY deploy/worker/worker.mjs ./worker.mjs
CMD ["node", "worker.mjs"]
