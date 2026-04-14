# 🟡 El Bunker

> Lab de tracking para un grupo de amigos de ingeniería. Cada módulo mide algo
> del grupo (juntadas, rankings, competencias absurdas). Cualquiera propone un
> módulo nuevo, alguien lo codea, y termina viviendo acá.

**Fase actual:** laboratorio. Sin auth. Los amigos se identifican con su
nombre (cookie). El objetivo a mediano plazo es generalizar todo esto a un
producto donde cualquier grupo pueda crear su propio bunker.

---

## Stack

- **Next.js 14** (App Router) + **TypeScript strict**
- **Tailwind CSS** (paleta oscura custom: `bunker-*`)
- **Supabase** (Postgres) como base de datos
- **Vercel** para deploy

---

## Correr local

### 1. Requisitos

- Node.js ≥ 18.18
- Una cuenta de Supabase (free tier sobra)

### 2. Instalar

```bash
npm install
```

### 3. Crear la base en Supabase

1. Creá un proyecto nuevo en [supabase.com](https://supabase.com).
2. Abrí el **SQL Editor** → New query.
3. Pegá y ejecutá todo `supabase/schema.sql`.
4. En **Project Settings → API**, copiá `Project URL` y la **Publishable key**
   (formato nuevo: `sb_publishable_*`).

### 4. Variables de entorno

```bash
cp .env.example .env.local
```

Completá `.env.local` con los valores del paso anterior:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```

### 5. Arrancar

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

---

## Deploy en Vercel

1. Pushear el repo a GitHub.
2. Importar el repo en Vercel (detecta Next.js solo).
3. En **Environment Variables**, agregar `NEXT_PUBLIC_SUPABASE_URL` y
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Deploy.

---

## Estructura del proyecto

```
src/
├── app/                      # Rutas del App Router
│   ├── layout.tsx            # Shell global (header, fuentes, grain)
│   ├── page.tsx              # Home — lista de módulos
│   ├── globals.css           # Tailwind + estilos base
│   ├── actions/              # Server Actions transversales
│   │   └── identity.ts       # Set/clear nombre del usuario actual
│   └── juntadas/             # MÓDULO: Juntadas
│       ├── page.tsx          # Listado + formulario de creación
│       ├── [id]/page.tsx     # Detalle — asistencia, excusas, votos
│       ├── actions.ts        # Server Actions del módulo
│       └── queries.ts        # Lecturas (Supabase) del módulo
│
├── components/
│   ├── ui/                   # Primitivos reutilizables (Button, Card, Input…)
│   └── NameBadge.tsx         # Widget de identidad del header
│
├── lib/
│   ├── env.ts                # Acceso validado a process.env
│   ├── format.ts             # Helpers puros (fechas, normalizar nombres)
│   ├── identity.ts           # Cookie-based "quién soy"
│   ├── types.ts              # Tipos de filas + esquema de Database
│   └── supabase/
│       ├── client.ts         # Cliente browser (anon)
│       └── server.ts         # Cliente server-side (por request)
│
└── modules/
    └── registry.ts           # Lista de módulos visibles en el home

supabase/
└── schema.sql                # Schema completo. Ejecutar en Supabase.
```

---

## Cómo agregar un módulo nuevo

El objetivo es que sumar una feature sea trivial. Ejemplo: "Ranking Baño".

### 1. Tablas

Agregar las tablas al final de `supabase/schema.sql` respetando las
convenciones:

- `id uuid primary key default gen_random_uuid()`
- `created_at timestamptz not null default now()`
- `member_name text not null` para usuarios (todavía no hay auth)
- Habilitar RLS y políticas `public read/write` (mismo patrón que Juntadas)

Re-ejecutar el SQL en el editor de Supabase.

### 2. Tipos

Agregar los tipos de las filas nuevas en `src/lib/types.ts` y sumarlos al
`Database["public"]["Tables"]` para que el cliente tipado los reconozca.

### 3. Carpeta del módulo

```
src/app/<slug>/
  page.tsx      # UI principal del módulo
  actions.ts    # Server Actions (writes)
  queries.ts    # Lecturas server-side
```

Convenciones:

- **`"use server"`** arriba de `actions.ts` y ninguna lectura directa de DB
  desde componentes cliente.
- **`import "server-only"`** en `queries.ts` para blindar que no se bundlee
  en el browser.
- Usar los primitivos de `components/ui/*` — no restilar botones/inputs a mano.
- Validar inputs en el server antes de tocar Supabase.
- Tirar `Error` con mensajes útiles; Next muestra el error boundary.

### 4. Registro

Agregar una entrada al array `MODULES` en `src/modules/registry.ts`:

```ts
{
  slug: "ranking-baño",
  title: "Ranking Baño",
  tagline: "…",
  emoji: "🚽",
  status: "live",
}
```

Listo — aparece en el home y tiene ruta propia.

---

## Reglas del juego (engineering)

- **TypeScript strict**, cero `any`.
- **Componentes chicos**, una responsabilidad cada uno.
- **No copy-paste**: si lo escribís dos veces, movelo a `lib/` o
  `components/ui/`.
- **Nada de secretos hardcodeados**: todo por `.env.local` via `lib/env.ts`.
- **Manejo de errores** en toda lectura/escritura de Supabase.
- **Mobile-first**: se va a usar 99% desde el celular.
- Escribí el código como si mañana lo abriera un pibe nuevo del grupo.

---

## Roadmap (ideas sueltas)

- [x] Juntadas + asistencia + votación de excusas
- [ ] Ranking Baño (contador con justificaciones fotográficas opcionales)
- [ ] Ranking Caldeo
- [ ] Efectividad Boliche
- [ ] Auth real (probablemente Clerk o Supabase Auth)
- [ ] Multi-grupo: cada grupo de amigos tiene su propio bunker
- [ ] Notificaciones push cuando alguien crea una juntada nueva
