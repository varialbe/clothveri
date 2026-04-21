# --- STAGE 1: Dependencies ---
FROM node:20-bookworm-slim AS deps
# libvips ist die Engine hinter Sharp. Unter Debian/Slim ist die Installation stabiler.
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    libvips-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# --- STAGE 2: Builder ---
FROM node:20-bookworm-slim AS builder
WORKDIR /app
# Wir brauchen libvips auch hier für den Build-Prozess
RUN apt-get update && apt-get install -y libvips-dev && rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# --- STAGE 3: Runner ---
FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV production

# Auch der Runner braucht die Library für die Bildverarbeitung
RUN apt-get update && apt-get install -y libvips && rm -rf /var/lib/apt/lists/*

# Ordner für deine lokalen Bilder erstellen
RUN mkdir -p public/uploads

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma 
COPY --from=builder /app/next.config.js ./next.config.js

EXPOSE 3000
CMD ["npm", "start"]