# Deju · Ayuno intermitente

PWA para controlar el ayuno intermitente: inicia y termina ayunos, sigue las fases del ayuno en directo, consulta estadísticas e historial, registra peso y medidas corporales y recibe recordatorios push.

## Funcionalidades

- **Ayunos**: un único ayuno activo a la vez, objetivo configurable y notas.
- **Planes**: 14:10, 16:8, 18:6, 20:4 y OMAD (`src/lib/plans.ts`).
- **Fases del ayuno**: zonas metabólicas en tiempo real (`src/lib/zones.ts`).
- **Estadísticas e historial**: rachas, medias por periodo e insignias (`src/lib/stats.ts`, `src/lib/badges.ts`).
- **Cuerpo**: registro de peso y medidas (`src/lib/body.ts`).
- **Datos**: exportación/importación CSV y tarjeta para compartir.
- **Notificaciones push**: hitos del ayuno enviados por un worker (Web Push / VAPID). En iOS requiere la PWA instalada.
- **Preferencias**: tema, color de acento, idioma (es, ca, en) y formato regional.
- **Páginas públicas SEO**: landing, planes, fases, calculadora, FAQ, sobre y privacidad, prerenderizadas en `/es`, `/ca` y `/en`, con `robots.txt` y `sitemap.xml`.
- **Analítica**: Umami.

## Stack

| Parte | Tecnología |
|---|---|
| Frontend | TanStack Start + TanStack Router (rutas por ficheros), React 19, Tailwind CSS 4, componentes estilo shadcn, Nitro |
| Backend | PocketBase (SQLite, auth, realtime), migraciones en `pocketbase/pb_migrations` y hooks en `pocketbase/pb_hooks` |
| Worker | Node (`worker/`) que consulta PocketBase y envía notificaciones push |
| Calidad | Biome (lint/format), Vitest, TypeScript |
| Deploy | Railway con Infrastructure as Code (`.railway/railway.ts`) |

## Estructura

```
src/
  routes/       Páginas de la app (index, history, settings, onboarding, login, welcome)
                y públicas ($lang.*), robots.txt y sitemap.xml
  components/   Componentes de UI
  lib/          Lógica de dominio (planes, zonas, estadísticas, CSV, push, SEO…) y sus tests
public/         manifest.webmanifest, service worker (sw.js), iconos e imágenes Open Graph
scripts/        brand.mjs: genera los iconos y las imágenes Open Graph de public/
pocketbase/     Dockerfile, migraciones y hooks de PocketBase
worker/         Worker de notificaciones push
.railway/       Configuración de Railway (IaC)
```

Colecciones de PocketBase: `users`, `fasts`, `weights`, `measurements`, `push_subscriptions` y `notification_log`.

## Desarrollo local

Requisitos: Node 22+ y el [binario de PocketBase](https://github.com/pocketbase/pocketbase/releases).

```sh
npm install

# 1. PocketBase
./pocketbase serve --dir=./pocketbase/pb_data \
  --migrationsDir=./pocketbase/pb_migrations \
  --hooksDir=./pocketbase/pb_hooks

# 2. Frontend (http://localhost:3000)
cp .env.example .env.local
npm run dev

# 3. Worker (opcional, para notificaciones push)
cd worker && cp .env.example .env && npm install && npm run dev
```

Genera las claves VAPID con `npx web-push generate-vapid-keys` y usa la misma clave pública en el frontend y en el worker.

### Variables de entorno

**Frontend** (`.env.local`, públicas, se inyectan en build)

| Variable | Descripción |
|---|---|
| `VITE_PB_URL` | URL de PocketBase |
| `VITE_VAPID_PUBLIC_KEY` | Clave pública VAPID |
| `VITE_SITE_URL` | Origen público, sin `/` final (canonical, hreflang, sitemap) |

**Worker** (`worker/.env`): `PB_URL`, `PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `POLL_INTERVAL_SECONDS`.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en el puerto 3000 |
| `npm run build` | Build de producción (Nitro, prerender de páginas públicas) |
| `npm start` | Arranca el build (`.output/server/index.mjs`) |
| `npm test` | Tests con Vitest |
| `npm run check` | Lint y formato con Biome (`lint` / `format` por separado) |
| `npm run generate-routes` | Regenera `src/routeTree.gen.ts` |

## Deploy

Tres servicios en Railway (`frontend`, `pocketbase`, `notif-worker`). Consulta [DEPLOY.md](DEPLOY.md) para variables, primer arranque de PocketBase y pasos de SEO.
