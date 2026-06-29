import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storage, usingSupabase } from "@/lib/storage";

/**
 * GET /api/apks
 * Returns every APK, newest first. The first element is the "latest build"
 * rendered in the hero card on the homepage.
 */
export async function GET() {
  try {
    const apks = await db.apk.findMany({
      orderBy: { createdAt: "desc" },
    });

    // For Supabase we expose a fresh signed URL per file so the client can
    // download directly. For the local backend the URL stays null and the
    // client uses the streaming /download route instead.
    const withUrls = await Promise.all(
      apks.map(async (a) => {
        let downloadUrl: string | null = null;
        try {
          downloadUrl = await storage.getDownloadUrl(a.storagePath);
        } catch {
          downloadUrl = null;
        }
        return { ...a, downloadUrl };
      }),
    );

    return NextResponse.json({ apks: withUrls, supabase: usingSupabase });
  } catch (err) {
    console.error("[GET /api/apks] failed", err);
    return NextResponse.json(
      { error: "Failed to load APKs" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/apks
 * Multipart form upload. Fields:
 *   - file:        the .apk file (required)
 *   - title:       human friendly title (required)
 *   - version:     version string, e.g. "v1.3.2" (required)
 *   - description: multi-line release notes (required)
 *
 * Returns the newly created APK record.
 */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data" },
      { status: 400 },
    );
  }

  const file = form.get("file");
  const title = (form.get("title") as string | null)?.trim();
  const version = (form.get("version") as string | null)?.trim();
  const description = (form.get("description") as string | null)?.trim() ?? "";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing APK file" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!version) {
    return NextResponse.json({ error: "Version is required" }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".apk")) {
    return NextResponse.json(
      { error: "Only .apk files are allowed" },
      { status: 400 },
    );
  }

  // Build a collision-resistant storage key. We prefix with a timestamp so the
  // folder stays naturally ordered by upload time on the local backend.
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const stamp = Date.now();
  const storagePath = `${stamp}-${safeName}`;

  try {
    // 1. Persist the file to the active storage backend.
    const { size } = await storage.upload(file, storagePath);

    // 2. Store the metadata row.
    const apk = await db.apk.create({
      data: {
        title,
        version,
        description,
        filename: file.name,
        storagePath,
        size,
        mimeType: "application/vnd.android.package-archive",
      },
    });

    // Attach a download URL for Supabase (null for local, client falls back
    // to the streaming route).
    let downloadUrl: string | null = null;
    try {
      downloadUrl = await storage.getDownloadUrl(storagePath);
    } catch {
      downloadUrl = null;
    }

    return NextResponse.json({ apk: { ...apk, downloadUrl } }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/apks] upload failed", err);
    // Best-effort cleanup of the orphaned file if the DB write failed.
    try {
      await storage.remove(storagePath);
    } catch {
      /* noop */
    }
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 },
    );
  }
}
