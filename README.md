# APKDrop

A minimal, personal APK distribution portal. Drop your latest `.apk` build on
the **/upload** page with a title, version and release notes, and it instantly
becomes the featured release on the homepage — complete with a one-tap download
button.

No accounts, no comments, no social features. Just a clean release portal.

---

## ✨ Features

**Homepage (`/`)**
- Latest build shown in a hero card with title, version, filename, file size,
  upload date and release notes
- Large **Download APK** button + **Copy link** button
- **Previous Builds** grid below, newest first, each with its own download
  button and collapsible release notes
- Friendly empty state before the first upload

**Upload page (`/upload`)**
- Drag & drop **or** click-to-browse file picker (`.apk` only)
- Release information form: **Title**, **Version**, **Description / Release notes**
- Real **upload progress** bar
- Success / error toast notifications
- **Existing builds** sidebar with one-click **delete**
- The newest upload automatically becomes the homepage's latest build

**General**
- Light / Dark / System theme (no flash on load)
- Responsive, mobile-first layout
- Vercel / Linear / Raycast-inspired minimal aesthetic
- TypeScript throughout

---

## 🧱 Tech stack

| Layer        | Choice                              |
| ------------ | ----------------------------------- |
| Framework    | Next.js 16 (App Router)             |
| Language     | TypeScript                          |
| Styling      | Tailwind CSS 4 + shadcn/ui          |
| Database     | Supabase Postgres                   |
| File storage | Supabase Storage (private bucket)   |
| Hosting      | Vercel                              |
| Toasts       | `sonner`                            |

---

## 🚀 Setup

### 1. Create a Supabase project

1. Go to <https://supabase.com> and create a new project.
2. Note your **Project URL**, **anon public key** and **service role key**
   (Project Settings → API).

### 2. Create the `apks` storage bucket

1. In the Supabase dashboard, open **Storage** → **New bucket**.
2. Name it exactly **`apks`**.
3. Set it to **Private**.

### 3. Create the `apks` database table

Run this SQL in the **SQL Editor** in the Supabase dashboard:

```sql
CREATE TABLE IF NOT EXISTS apks (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  version TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  size INTEGER NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/vnd.android.package-archive',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_apks_created_at ON apks (created_at DESC);
```

### 4. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

| Name                              | Value                                   |
| --------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | `https://[PROJECT-REF].supabase.co`     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Supabase anon public key                |
| `SUPABASE_SERVICE_ROLE_KEY`       | Supabase service role key (server only) |

### 5. Install & run

```bash
npm install
npm run dev
```

Open **http://localhost:3000** for the homepage and **http://localhost:3000/upload**
to publish a build.

### 6. Deploy to Vercel

1. Push the repo to GitHub.
2. Import into Vercel — it detects Next.js automatically.
3. Add the three environment variables in Vercel project settings.

---

## 📁 Project structure

```
src/
  app/
    layout.tsx               # Root layout: fonts, theme, toaster
    page.tsx                 # Homepage (fetches latest builds)
    upload/page.tsx          # Upload page
    api/
      apks/
        route.ts             # GET list, POST upload
        [id]/
          route.ts           # GET single, DELETE
          download/route.ts  # GET → redirect to signed URL
  components/
    site-header.tsx          # Sticky top bar + nav + theme toggle
    site-footer.tsx          # Footer
    theme-provider.tsx       # next-themes wrapper
    theme-toggle.tsx         # Light/dark button
    latest-apk-card.tsx      # Hero card for the newest build
    previous-build-card.tsx  # Compact card for older builds
    release-notes.tsx        # Renders release notes
    dropzone.tsx             # Drag & drop .apk picker
    upload-form.tsx          # Upload experience (form, progress, delete)
    empty-state.tsx          # "No builds yet" placeholder
  lib/
    db.ts                    # Supabase client + query helpers
    storage.ts               # Supabase Storage operations
    mappers.ts               # Row → API type converter
    format.ts                # File size / date / time-ago helpers
    types.ts                 # Shared Apk type
    utils.ts                 # cn() class merge
```

---

## 🛠️ Scripts

| Script          | What it does                              |
| --------------- | ----------------------------------------- |
| `npm run dev`   | Start the Next.js dev server on port 3000 |
| `npm run build` | Production build                          |
| `npm run lint`  | Run ESLint                                |

---

## 📝 Usage

1. Build your Android app and produce an `.apk`.
2. Open `/upload`, enter a **title**, a **version** and your **release notes**.
3. Drag the `.apk` onto the dropzone and click **Publish build**.
4. The build is now the featured release on `/` — hit **Download APK** to install.
5. Older builds move into the **Previous Builds** grid automatically.

Enjoy shipping builds. 🚀
# apkdrop
