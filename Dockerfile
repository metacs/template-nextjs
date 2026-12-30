# syntax=docker/dockerfile:1.7
#
# Build multi-stage para Next.js 16 (App Router) com output: 'standalone'.
#
#   deps     -> resolve node_modules a partir do package-lock (cache-friendly).
#   builder  -> roda `next build` recebendo NEXT_PUBLIC_* via ARG.
#   runner   -> imagem final mínima, com usuário não-root e só o standalone.
#
# Notas:
#  * `NEXT_PUBLIC_*` precisa estar disponível no momento do build pois é
#    inlineado no bundle do client. Variáveis server-only (SUPABASE_SERVICE_ROLE_KEY,
#    RECAPTCHA_SECRET_KEY, etc) entram em runtime via env_file no compose.
#  * `output: 'standalone'` está habilitado em next.config.mjs.

ARG NODE_VERSION=24-alpine

# -------------------------- deps ---------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

# libc6-compat resolve binários nativos (sharp etc) em musl alpine.
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci

# -------------------------- builder ------------------------------------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build args para variáveis client-exposed. Caso não passe, ficam vazias
# e o app cai nos defaults / falha de forma controlada.
ARG NEXT_PUBLIC_APP_NAME
ARG NEXT_PUBLIC_APP_DESCRIPTION
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_RECAPTCHA_ENABLED
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY

ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME \
    NEXT_PUBLIC_APP_DESCRIPTION=$NEXT_PUBLIC_APP_DESCRIPTION \
    NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL \
    NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY \
    NEXT_PUBLIC_RECAPTCHA_ENABLED=$NEXT_PUBLIC_RECAPTCHA_ENABLED \
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY=$NEXT_PUBLIC_RECAPTCHA_SITE_KEY \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

RUN npm run build

# -------------------------- runner -------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Usuário não-root para reduzir blast radius caso o container seja comprometido.
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

# Standalone já contém o mínimo de node_modules; static e public ficam de fora.
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
