# Deploy en Railway

Un proyecto de Railway con tres servicios desde este repo:

| Servicio | Root directory | Notas |
|---|---|---|
| `frontend` | `/` | Nitro (Node). Dominio público. |
| `pocketbase` | `/pocketbase` | Dockerfile. **Volumen montado en `/pb/pb_data`**. Dominio público (el navegador habla con él). Puerto 8090. |
| `notif-worker` | `/worker` | Dockerfile. Sin dominio. |

> **PocketBase debe tener exactamente 1 réplica** (guarda los clientes realtime en memoria y usa SQLite). `.railway/railway.ts` ya fija 1 réplica.
>
> La migración `1760200000_trusted_proxy.js` configura *Trusted proxy* (`X-Real-IP`, `X-Forwarded-For`). Sin ella PocketBase ve la IP del proxy de Railway, que cambia en cada petición, y el realtime falla con `400 Invalid realtime client`. No la quites en Settings → Application.

La configuración de los servicios (watch paths, healthchecks, política de reinicio, límites de CPU/RAM, sleep) vive en `.railway/railway.ts` (Infrastructure as Code). Previsualiza con `railway config plan` y aplica con `railway config apply`. Las variables no las gestiona IaC (`variables: { managed: false }`).

## Variables

Genera las claves VAPID una vez: `npx web-push generate-vapid-keys`.

**frontend** (se inyectan en build, son públicas)
- `VITE_PB_URL=https://${{pocketbase.RAILWAY_PUBLIC_DOMAIN}}`
- `VITE_VAPID_PUBLIC_KEY=...`
- `VITE_SITE_URL=https://<tu-dominio>` (sin `/` final). Se usa en canonical, hreflang, Open Graph y `sitemap.xml`; las páginas públicas se prerenderizan en build, así que hay que redeployar si cambia el dominio.

**notif-worker**
- `PB_URL=http://${{pocketbase.RAILWAY_PRIVATE_DOMAIN}}:8090`
- `PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD`
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:tu@email`

## Primer arranque de PocketBase
1. Abre `https://<pocketbase>/_/` y crea el superuser (o `pocketbase superuser upsert` vía `railway ssh`).
2. Las migraciones de `pocketbase/pb_migrations` se aplican solas al arrancar.
3. En *Settings → Application* pon la URL del frontend y revisa CORS si lo restringes.

## Desarrollo local
```sh
# PocketBase (binario descargado de github.com/pocketbase/pocketbase/releases)
./pocketbase serve --dir=./pocketbase/pb_data --migrationsDir=./pocketbase/pb_migrations --hooksDir=./pocketbase/pb_hooks
# Frontend: copia .env.example a .env.local
npm run dev
# Worker: copia worker/.env.example a worker/.env
cd worker && npm run dev
```

Las notificaciones push en iOS solo funcionan con la PWA instalada en la pantalla de inicio.

## SEO
- Páginas públicas prerenderizadas en cada idioma de `PUBLIC_LOCALES`: `/es`, `/ca`, `/en`, `/fr`, `/de`, `/pt`, `/nl`, `/it`, `/gl`, `/eu` (landing, planes, fases, calculadora, FAQ, sobre, privacidad). La lista vive en `src/lib/public-pages.ts` y el texto en `src/lib/seo-content.ts` (es/ca/en) y `src/lib/locales/<idioma>.ts` (el resto, junto a los textos de la app).
- `/robots.txt` y `/sitemap.xml` son rutas de servidor (`src/routes/robots[.]txt.ts`, `src/routes/sitemap[.]xml.ts`).
- Tras el primer deploy: da de alta el dominio en Google Search Console y Bing Webmaster Tools y envía `https://<tu-dominio>/sitemap.xml`.
- Comprueba la vista previa social con el [Sharing Debugger de Facebook](https://developers.facebook.com/tools/debug/) y el [Rich Results Test](https://search.google.com/test/rich-results).
