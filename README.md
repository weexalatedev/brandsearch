# BrandSearch

A searchable directory of the world's most recognisable brands — logos, brand
colours, industries, headquarters and official links. Built with **Next.js 15
(App Router)**, **shadcn/ui** + Tailwind CSS, **Firebase Cloud Messaging**
push notifications, and deployable to **Cloudflare Workers** via
[OpenNext](https://opennext.js.org/cloudflare).

## Features

- 🔎 **Instant brand search** — global ⌘K command palette plus URL-driven
  directory search, category filters and sorting (shareable, server-rendered).
- 🎨 **Brand profiles** — logo (with monogram fallback), click-to-copy colour
  palette, company facts, social links, related brands and JSON-LD.
- 🔔 **Push notifications (FCM)** — web-push subscription UI with topic
  preferences, foreground toasts, background service worker, test-send and an
  admin broadcast endpoint. Tokens are stored in Cloudflare KV when bound.
- 🌗 **Dark / light mode**, responsive layout, loading skeletons, 404 & error
  boundaries — all shadcn/ui.
- 🔌 **Public JSON API** — `/api/brands`, `/api/brands/:slug`,
  `/api/notifications/*`.
- 🚀 **Cloudflare Workers ready** — OpenNext build + wrangler config.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (Next)
npm run lint
```

Copy `.env.example` to `.env.local` if you want to enable optional providers
(Brandfetch / Logo.dev) — the app runs fine on the bundled seed data without
any keys.

## Enabling FCM push notifications

1. Create a Firebase project → add a **Web app** → copy the config into
   `NEXT_PUBLIC_FIREBASE_*` env vars.
2. **Cloud Messaging → Web Push certificates**: generate a key pair and set
   `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
3. **Project settings → Service accounts → Generate new private key** and set
   `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
   (server-side only; keep it secret).
4. Optional: set `ADMIN_SECRET` to protect `POST /api/notifications/send`.

Without these variables the whole UI still works — the notification widgets
simply report that push is not configured.

Endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/notifications/status?token=` | Subscription state for a token |
| `POST` | `/api/notifications/subscribe` | Save token + topics |
| `POST` | `/api/notifications/unsubscribe` | Remove a token |
| `POST` | `/api/notifications/test` | Send a test push to the caller's token |
| `POST` | `/api/notifications/send` | Admin broadcast (header `x-admin-secret`) |

Broadcast body: `{ "title": "...", "body": "...", "url": "/brands", "topic": "new-brands" }`
(topic is optional; omit it to reach every subscriber). Unregistered tokens
are pruned automatically.

## Deploy to Cloudflare Workers

```bash
npm install
npx wrangler login            # one-time
npm run deploy                # opennextjs-cloudflare build + deploy
```

First-time setup tips:

- **KV (recommended)** — make push subscriptions durable:

  ```bash
  npx wrangler kv namespace create NOTIFICATIONS_KV
  ```

  Paste the returned `id` into the `kv_namespaces` block in `wrangler.jsonc`
  (it is pre-written, commented).

- **Secrets & vars**:

  ```bash
  npx wrangler secret put ADMIN_SECRET
  npx wrangler secret put FIREBASE_PROJECT_ID
  npx wrangler secret put FIREBASE_CLIENT_EMAIL
  npx wrangler secret put FIREBASE_PRIVATE_KEY
  # non-secret client vars → vars in wrangler.jsonc or `wrangler versions upload`
  ```

- **Local worker preview**: `npm run preview` (builds and runs the real worker
  on `http://localhost:8787`).

## Project structure

```
src/
├── app/                    # App Router pages + API routes
│   ├── api/brands/         # Directory API
│   ├── api/notifications/  # FCM subscribe/unsubscribe/status/test/send
│   ├── brands/             # Directory + [slug] profile
│   └── firebase-messaging-sw.js/  # Service worker (config injected per env)
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── site/               # Header, ⌘K search, cards, hero, footer…
│   └── push/               # Notification provider, bell, setup card
├── lib/
│   ├── brands/             # Repository, providers, scraping helpers
│   ├── cloudflare/         # Worker env access (KV binding, graceful fallback)
│   ├── firebase/           # Firebase client bootstrap
│   └── notifications/      # Topics, token store, FCM HTTP v1 sender
└── data/brands.ts          # Seed dataset (zero-config data source)
```

## Data & enrichment

The directory ships with a curated seed dataset. `src/lib/brands/providers`
contains adapters for Brandfetch, Wikidata and a local fallback (see
`docs/brand-data-sources.md`) that can refresh records when credentials are
configured.
