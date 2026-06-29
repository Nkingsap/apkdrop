# APKDrop

A minimal, personal APK distribution portal. Drop your latest `.apk` build on the
**/upload** page with a title, version and release notes, and it instantly
becomes the featured release on the homepage — complete with a one-tap download
button and a QR code so you can install it on your phone by scanning.

No accounts, no comments, no social features. Just a clean release portal.

---

## ✨ Features

**Homepage (`/`)**
- Latest build shown in a hero card with title, version, filename, file size,
  upload date and release notes
- Large **Download APK** button + **Copy link** button
- **QR code** that encodes a stable, never-expiring download URL — scan with
  your phone camera to install directly
- **Previous Builds** grid below, newest first, each with its own download
  button and collapsible release notes
- Friendly empty state before the first upload

**Upload page (`/upload`)**
- Drag & drop **or** click-to-browse file picker (`.apk` only)
- Release information form: **Title**, **Version**, **Description / Release notes**
  (multi-line, bullet points rendered nicely)
- Real **upload progress** bar
- Success / error toast notifications
- **Existing builds** sidebar with one-click **delete** (removes metadata *and*
  the file)
- The newest upload automatically becomes the homepage's latest build

**General**
- Light / Dark / System theme (no flash on load)
- Responsive, mobile-first layout (touch-friendly buttons, stacked cards)
- Vercel / Linear / Raycast-inspired minimal aesthetic
- TypeScript throughout, reusable components, well-commented code

---

## 🧱 Tech stack

| Layer        | Choice                                              |
| ------------ | --------------------------------------------------- |
| Framework    | Next.js 16 (App Router)                             |
| Language     | TypeScript                                          |
| Styling      | Tailwind CSS 4 + shadcn/ui (New York)               |
| Metadata DB  | Prisma ORM (SQLite locally, Postgres on Vercel)     |
| File storage | Local filesystem **or** Supabase Storage (auto-swap)|
| QR codes     | `qrcode.react`                                      |
| Toasts       | `sonner`                                            |

### Storage backends (automatic)

APKDrop ships with a storage abstraction (`src/lib/storage.ts`) that picks the
backend based on environment variables — **no code changes needed** when you
move from local dev to Vercel:

- **No Supabase env vars** → files are written to `storage/apks/` and streamed
  back through `/api/apks/[id]/download`. This is what runs in the sandbox.
- **Supabase env vars present** → files are uploaded to a Supabase Storage
  bucket named `apks` and served via signed URLs. This is what runs on Vercel.

---

## 🚀 Quick start (local development)

```bash
# 1. Install dependencies
bun install            # or: npm install

# 2. Configure the database URL (SQLite for local dev)
#    .env should already contain:
#    DATABASE_URL="file:./db/custom.db"

# 3. Create the database schema
bun run db:push

# 4. Start the dev server
bun run dev
```

Open **http://localhost:3000** for the homepage and **http://localhost:3000/upload**
to publish a build. Files are stored locally in `storage/apks/` — no Supabase
credentials required for local development.

---

## ☁️ Production setup (Vercel + Supabase)

APKDrop is designed to deploy on Vercel with Supabase for both file storage and
metadata. Follow these steps.

### 1. Create a Supabase project

1. Go to <https://supabase.com> and create a new project.
2. Note your **Project URL**, **anon public key** and **service role key**
   (Project Settings → API).

### 2. Create the `apks` storage bucket

1. In the Supabase dashboard, open **Storage** → **New bucket**.
2. Name it exactly **`apks`**.
3. Set it to **Private** (downloads go through signed URLs generated with the
   service role key, so the files themselves stay protected).

### 3. Create the metadata table

Because APKDrop uses Prisma, the easiest path is to point Prisma at your
Supabase Postgres database and let it create the table:

1. In Supabase, open **Project Settings → Database → Connection string**.
   Copy the **URI** (direct connection, e.g.
   `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`).
2. Swap the Prisma datasource provider from `sqlite` to `postgresql` in
   `prisma/schema.prisma`:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. Run the migration locally against your Supabase database:

   ```bash
   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres" \
     bun run db:push
   ```

   This creates the `Apk` table in Supabase Postgres.

> **Note:** the `Apk` model stores `title`, `version`, `description`,
> `filename`, `storagePath`, `size`, `mimeType` and timestamps. See
> `prisma/schema.prisma` for the full schema.

### 4. Configure environment variables on Vercel

In your Vercel project settings → **Environment Variables**, add:

| Name                              | Value                                                |
| --------------------------------- | ---------------------------------------------------- |
| `DATABASE_URL`                    | Your Supabase Postgres connection string             |
| `NEXT_PUBLIC_SUPABASE_URL`        | `https://[PROJECT-REF].supabase.co`                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Supabase anon public key                             |
| `SUPABASE_SERVICE_ROLE_KEY`       | Supabase service role key (**server only, never expose**) |

The presence of `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
automatically switches APKDrop from local file storage to Supabase Storage.

### 5. Deploy

1. Push the repo to GitHub and import it into Vercel, **or** use the Vercel CLI:
   ```bash
   vercel --prod
   ```
2. Vercel detects Next.js automatically. No custom build settings required.

That's it — your APKDrop instance is live. Visit `/upload` to publish your first
build and `/` to share the download link or QR code.

---

## 🔐 A note on security

APKDrop intentionally has **no authentication** — it's built for personal use.
Anyone who knows the `/upload` URL can publish a build. If you ever want to
lock the upload page down:

- Add NextAuth.js (already installed) and wrap the `/upload` route + the
  `POST /api/apks` and `DELETE /api/apks/[id]` handlers behind a session check.
- The homepage and download route stay public so installs keep working.

The Supabase **service role key** is only ever used server-side and must never
be exposed to the client. It's read from `SUPABASE_SERVICE_ROLE_KEY` (no
`NEXT_PUBLIC_` prefix), which keeps it out of the browser bundle.

---

## 📁 Project structure

```
prisma/
  schema.prisma              # Apk model (metadata)
src/
  app/
    layout.tsx               # Root layout: fonts, theme provider, toaster
    page.tsx                 # Homepage (server component, fetches latest builds)
    upload/page.tsx          # Upload page (server component + client form)
    api/
      apks/
        route.ts             # GET list, POST upload
        [id]/
          route.ts           # GET single, DELETE
          download/route.ts  # GET — streams the file / redirects to signed URL
  components/
    site-header.tsx          # Sticky top bar + nav + theme toggle
    site-footer.tsx          # Sticky footer
    theme-provider.tsx       # next-themes wrapper
    theme-toggle.tsx         # Light/dark button
    latest-apk-card.tsx      # Hero card for the newest build
    previous-build-card.tsx  # Compact card (reused on home + upload pages)
    release-notes.tsx        # Renders multi-line / bulleted release notes
    apk-qr-code.tsx          # QR code → stable download URL
    dropzone.tsx             # Drag & drop .apk picker
    upload-form.tsx          # Full upload experience (form, progress, delete)
    empty-state.tsx          # "No builds yet" placeholder
  lib/
    db.ts                    # Prisma client singleton
    storage.ts               # Storage abstraction (local ↔ Supabase)
    format.ts                # File size / date / time-ago helpers
    types.ts                 # Shared Apk type
    utils.ts                 # cn() class merge
storage/
  apks/                      # Local APK files (gitignored, dev only)
```

---

## 🛠️ Scripts

| Script             | What it does                              |
| ------------------ | ----------------------------------------- |
| `bun run dev`      | Start the Next.js dev server on port 3000 |
| `bun run lint`     | Run ESLint                                |
| `bun run db:push`  | Push the Prisma schema to the database    |
| `bun run db:generate` | Regenerate the Prisma client           |

---

## 📝 Usage

1. Build your Android app and produce an `.apk`.
2. Open `/upload`, enter a **title** (e.g. `APKDrop Beta 5`), a **version**
   (e.g. `v1.3.2`) and your **release notes** (one bullet per line, starting
   with `•`).
3. Drag the `.apk` onto the dropzone and click **Publish build**.
4. The build is now the featured release on `/` — scan the QR code with your
   phone or hit **Download APK** to install.
5. Older builds move into the **Previous Builds** grid automatically.

Enjoy shipping builds. 🚀
