FROM oven/bun:1.4.5-alpine AS deps
WORKDIR /app/backend-elysia

COPY backend-elysia/package.json backend-elysia/bun.lock ./

RUN bun install --ignore-scripts

FROM deps AS prisma
WORKDIR /app/backend-elysia

ENV DATABASE_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder?schema=public

COPY backend-elysia/prisma ./prisma
COPY backend-elysia/prisma.config.ts ./

RUN bunx prisma generate && bun --bun node_modules/prisma/build/index.js version

FROM prisma AS builder
WORKDIR /app/backend-elysia

COPY backend-elysia/src ./src
COPY backend-elysia/tsconfig.json ./

RUN bun run build

FROM oven/bun:1.4.5-alpine AS runner
WORKDIR /app/backend-elysia

ENV NODE_ENV=production
ENV PORT=3001

COPY --from=builder /app/backend-elysia/dist ./dist
COPY --from=prisma /app/backend-elysia/generated ./generated
COPY --from=prisma /app/backend-elysia/node_modules ./node_modules
COPY backend-elysia/prisma ./prisma
COPY backend-elysia/prisma.config.ts ./
COPY backend-elysia/package.json ./

EXPOSE 3001

USER bun

RUN DATABASE_URL=postgresql://localhost:5432/placeholder bun --bun node_modules/prisma/build/index.js version

CMD ["bun", "dist/index.js"]
