import { NextResponse } from "next/server";
import { getAllApks, createApk } from "@/lib/db";
import { storage } from "@/lib/storage";
import { rowToApk } from "@/lib/mappers";

/**
 * GET /api/apks
 * Returns every APK, newest first.
 */
export async function GET() {
  try {
    const rows = await getAllApks();

    const apks = await Promise.all(
      rows.map(async (row) => {
        let downloadUrl: string | null = null;
        try {
          downloadUrl = await storage.getDownloadUrl(row.storage_path);
        } catch {
          downloadUrl = null;
        }
        return rowToApk(row, downloadUrl);
      }),
    );

    return NextResponse.json({ apks });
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
 * Saves the metadata row for an APK already uploaded to Supabase Storage.
 * Accepts a JSON body:
 *   - title:       human friendly title (required)
 *   - version:     version string (required)
 *   - description: multi-line release notes (optional)
 *   - filename:    original filename (required)
 *   - storagePath: storage key / path inside the bucket (required)
 *   - size:        file size in bytes (required)
 */
export async function POST(request: Request) {
  try {
    const { title, version, description, filename, storagePath, size } =
      await request.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!version?.trim()) {
      return NextResponse.json({ error: "Version is required" }, { status: 400 });
    }
    if (!filename || !storagePath || typeof size !== "number") {
      return NextResponse.json(
        { error: "Complete file details are required" },
        { status: 400 },
      );
    }

    // Store the metadata row.
    const row = await createApk({
      title: title.trim(),
      version: version.trim(),
      description: description?.trim() ?? "",
      filename,
      storage_path: storagePath,
      size,
      mime_type: "application/vnd.android.package-archive",
    });

    // Attach a download URL.
    let downloadUrl: string | null = null;
    try {
      downloadUrl = await storage.getDownloadUrl(storagePath);
    } catch {
      downloadUrl = null;
    }

    return NextResponse.json(
      { apk: rowToApk(row, downloadUrl) },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/apks] metadata save failed", err);
    return NextResponse.json(
      { error: "Failed to save release metadata. Please try again." },
      { status: 500 },
    );
  }
}
