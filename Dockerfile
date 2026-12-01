# syntax=docker/dockerfile:1.7

FROM node:20-slim AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# ติดตั้งเฉพาะสิ่งที่จำเป็นใน base เพื่อให้ทุก stage ใช้ร่วมกันโดยไม่ต้องรัน apt-get ซ้ำ
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt,sharing=locked \
    apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*


# =========================================================
# DEPENDENCIES
# =========================================================
FROM base AS deps

COPY package.json package-lock.json ./

# ใช้ BuildKit cache เก็บแพ็กเกจ npm ไม่ต้องโหลดใหม่จากอินเทอร์เน็ตทุกรอบ
RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline --no-audit


# =========================================================
# BUILD
# =========================================================
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_BASE_PATH=/ythcar
ARG NEXT_PUBLIC_API_URL=/ythcar

ENV NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# ส่งค่าชั่วคราวเฉพาะตอน Build เพื่อไม่ให้ Next.js พังระหว่าง Collecting page data
# (ค่าจริงจะถูกอ่านจากไฟล์ .env ตอนรัน Container ใน stage runner)
RUN --mount=type=cache,target=/app/.next/cache \
    DATABASE_URL="mysql://build:build@127.0.0.1:3306/build" \
    JWT_SECRET="build_time_dummy_secret_key_for_nextjs" \
    npm run build


# =========================================================
# PRODUCTION
# =========================================================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# กำหนดสิทธิ์ให้ user nextjs เขียนไฟล์ลงโฟลเดอร์รูปภาพได้แน่นอน
RUN mkdir -p /app/public/images/cars /app/public/images/user \
    && chown -R nextjs:nodejs /app/public/images \
    && chmod -R 775 /app/public/images

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]