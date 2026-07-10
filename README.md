# Banco de Preguntas — Anestesiología

PWA en React + Vite + Supabase para estudiar con preguntas de opción múltiple,
sistema de repaso espaciado (Leitner) y modo administrador.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (normalmente http://localhost:5173).

## Variables de entorno

Copia `.env.example` a `.env.local` y completa:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`: Settings → API en Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: misma pantalla, solo se usa localmente para el
  script de importación. **Nunca** la pongas en Vercel ni en el frontend.

## Base de datos

1. Pega `supabase/schema.sql` en el SQL Editor de Supabase y ejecútalo.
2. Crea el usuario admin en **Authentication → Users → Add user** (correo +
   contraseña). Ese login protege `/admin`.
3. Importa las preguntas del JSON:
   ```bash
   npm run import-questions
   ```
   Puedes volver a correrlo cuando quieras: actualiza (upsert) por `id`, no duplica.

## Iconos PWA

Ya generados en `public/icons/`. Si cambias el diseño, edita el SVG en
`scripts/generate-icons.mjs` y corre `npm run icons`.

## Desplegar en Vercel

1. Sube este proyecto a un repositorio de GitHub.
2. En Vercel: **New Project** → importa el repo (detecta Vite automáticamente).
3. En **Environment Variables** agrega solo `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` (NO la service role key).
4. Deploy. Vercel da HTTPS automático, necesario para instalar la PWA.

## Instalar en el celular

- **Android (Chrome)**: abre la URL, aparece un banner "Instalar" o desde el
  menú ⋮ → "Instalar app".
- **iPhone (Safari)**: abre la URL → botón de compartir (cuadro con flecha) →
  "Añadir a pantalla de inicio". iOS no muestra un banner automático, siempre
  es este paso manual.

## Modo offline

Al abrir la app con internet, guarda una copia de las preguntas en el
dispositivo (localStorage). Si luego no hay conexión, usa esa copia. El
progreso (sistema Leitner) también vive en localStorage, por dispositivo —
no se sincroniza entre celular y computador todavía. Si más adelante quieres
progreso compartido entre dispositivos, se puede mover a una tabla de
Supabase asociada a una cuenta de usuario.
