# HSK ไทย — Chinese Learning App (Zero to HSK 6)

Mobile-first web application teaching Mandarin Chinese (zero to HSK 6) to Thai-speaking Gen Z learners, with Thai explanations.

## Priority Order

1. **System correctness, reliability, and performance**
2. **UX and UI**
3. **Visual and motion polish**

Whenever two priorities conflict, the lower number wins.

## Architecture & Conventions

- **Runtime & Bundling**: Vanilla JavaScript with native ES modules (`type="module"`), zero bundler, served by any static HTTP server.
- **Directory Layout**:
  - `/src/core` — pure logic & adapters (`storage.js`, `events.js`, `router.js`, `theme.js`, plus `scheduler.js` in Phase 1 and content helpers in Phase 2)
  - `/src/ui` — design tokens (`tokens.css`), shell layout (`shell.css`), motion system (`motion.js`), and reusable UI components (`/src/ui/components`)
  - `/src/screens` — route definitions and screen modules
  - `/data` — validated vocabulary and lesson JSON datasets
  - `/tests` — deterministic unit tests using `node:test`
- **File Size Limit**: Keep every file under ~300 lines; split modules cleanly as they grow.
- **Storage Interface**: All persistence goes through `storage` (`get`, `set`, `append`, `list`). Phase 0–8 use `localStorage`; Phase 9 swaps in `IndexedDB` behind the same async interface.
- **Theming & Tokens**:
  - Dark theme (`data-theme="dark"`) is the default; light theme (`data-theme="light"`) is supported and persisted.
  - All colors, border radii, and animation durations must be CSS custom properties in `src/ui/tokens.css`.
  - Font stack pairs `Noto Sans Thai` and `Noto Sans SC`.
- **Tone Accessibility**:
  - Tone colors are **never** shown without tone marks: Tone 1 red (`--tone-1`), Tone 2 amber (`--tone-2`), Tone 3 green (`--tone-3`), Tone 4 blue (`--tone-4`), Neutral gray (`--tone-neutral`).
- **Motion & Mobile Ergonomics**:
  - Animate **only** `transform` and `opacity`.
  - Always respect `prefers-reduced-motion: reduce` via `src/ui/motion.js` and CSS media queries.
  - Minimum tap target is `48 × 48 px` (`--tap-min: 48px`).
  - Layouts must render cleanly at `360 px` viewport width without horizontal overflow.

## Running Locally

Serve the root folder with any static file server and open `/index.html`:

```bash
npx serve .
# or python -m http.server 8080
```

## Running Tests

```bash
node --test tests/*.test.js
```

## Offline Mode & Supabase Cloud Sync Setup (Phase 9)

- **Offline PWA**: `sw.js` precaches the app shell and JSON datasets and caches audio files in `hsk-thai-audio-v1`. Progress is stored locally in `IndexedDB` (`hsk_thai_db`) with automatic one-time migration from `localStorage`.
- **Cloud Sync Security Rule**: **Never** put `service_role` or `sb_secret_*` keys in client code. Only use your project's public URL and `anon` (publishable) key, protected by Supabase Row-Level Security (RLS).
- **Setup Steps**:
  1. Create a Supabase project and enable **Email** provider under *Authentication → Providers*.
  2. Run the following SQL in the Supabase *SQL Editor*:
     ```sql
     create table if not exists public.user_sync_snapshots (
       user_id uuid primary key references auth.users(id) on delete cascade,
       payload jsonb not null default '{}'::jsonb,
       updated_at timestamptz not null default now()
     );
     alter table public.user_sync_snapshots enable row level security;
     create policy "Users manage own snapshot" on public.user_sync_snapshots
       for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
     ```
  3. Open `#/settings` in the app, paste your `https://YOUR_PROJECT_REF.supabase.co` URL and `anon` public key, sign up / sign in, and tap **ซิงก์ข้อมูลตอนนี้**. Append-only review logs merge across devices by union on `entry.id` so two devices never overwrite each other.
