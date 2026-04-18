# --- STAGE 1: Dependencies ---
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

# Kopiere Paket-Dateien
COPY package.json package-lock.json* ./
# Installiere ALLE Abhängigkeiten (auch devDeps für den Build)
RUN npm install

# --- STAGE 2: Builder ---
FROM node:20-alpine AS builder
WORKDIR /app
# Kopiere die installierten node_modules aus der deps-Stage
COPY --from=deps /app/node_modules ./node_modules
# Kopiere den gesamten Rest des Codes
COPY . .

# Prisma-Client generieren (Wichtig für die DB-Kommunikation)
# Falls du kein Prisma nutzt, kannst du die nächste Zeile mit # auskommentieren
RUN npx prisma generate

# Next.js Build ausführen
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# --- STAGE 3: Runner ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Wir erstellen eine schlanke Umgebung und kopieren nur das Nötigste
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
# Falls du Prisma nutzt, brauchen wir das Schema im Runner
COPY --from=builder /app/prisma ./prisma 
# Wichtig für den /auth Pfad
COPY --from=builder /app/next.config.js ./next.config.js

EXPOSE 3000

# Start-Befehl
CMD ["npm", "start"]