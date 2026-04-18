# Varialbe Fashion Auth

Containerisierte Next.js-App fuer Fashion-Authentifizierung, Resell-Pricing und Verkaufstexte mit Google Gemini 1.5 Flash.

## Stack

- Next.js App Router mit `basePath: "/auth"`
- Tailwind CSS, Framer Motion, Lucide Icons
- PostgreSQL + Prisma
- Cloudinary fuer Bildspeicherung
- Google Gemini 1.5 Flash via `@google/generative-ai`
- Docker + Docker Compose

## Environment

Lege eine `.env` aus `.env.example` an:

```env
DATABASE_URL="postgresql://fashion:fashion_password@postgres:5432/fashion_auth?schema=public"
GEMINI_API_KEY="..."
CLOUDINARY_URL="cloudinary://API_KEY:API_SECRET@CLOUD_NAME"
NEXTAUTH_SECRET="ein-langer-zufaelliger-secret"
```

## Start

```bash
docker-compose up --build
```

Beim Start fuehrt der Web-Container automatisch aus:

```bash
npx prisma migrate deploy
npx prisma db seed
npm run start
```

Seeded Login:

```text
Username: varialbe
Password: 39dn__dindun37
```

Lokale URLs:

```text
Dashboard: http://localhost:3000/auth/dashboard
Login:     http://localhost:3000/auth/login
Cert:      http://localhost:3000/auth/cert/:id
API:       http://localhost:3000/auth/api/v1/product/:id
```

## Lokale Entwicklung

Starte nur PostgreSQL:

```bash
docker-compose up -d postgres
```

Nutze lokal diese `DATABASE_URL`, weil Next.js dann ausserhalb des Docker-Netzwerks laeuft:

```env
DATABASE_URL="postgresql://fashion:fashion_password@localhost:5432/fashion_auth?schema=public"
```

Danach:

```bash
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Die App laeuft dann auf:

```text
http://localhost:3000/auth/login
```

## API-Key

Im Dashboard einen API-Key generieren und danach so abrufen:

```bash
curl -H "Authorization: Bearer vfa_..." \
  http://localhost:3000/auth/api/v1/product/PRODUCT_ID
```

Alternativ:

```bash
curl -H "x-api-key: vfa_..." \
  http://localhost:3000/auth/api/v1/product/PRODUCT_ID
```

## Apache Reverse Proxy

Beispiel fuer `varialbe.xyz/auth`:

```apache
ProxyPreserveHost On
ProxyPass        /auth http://127.0.0.1:3000/auth
ProxyPassReverse /auth http://127.0.0.1:3000/auth
```

Aktiviere dafuer ueblicherweise:

```bash
a2enmod proxy proxy_http headers rewrite
systemctl reload apache2
```
