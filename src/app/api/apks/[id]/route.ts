import { NextResponse } from "next/server";
import { getApkById, deleteApk } from "@/lib/db";
import { storage } from "@/lib/storage";
import { rowToApk } from "@/lib/mappers";

/**
 * GET /api/apks/[id]
 * Returns a single APK record.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const row = await getApkById(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ apk: rowToApk(row) });
}

/**
 * DELETE /api/apks/[id]
 * Removes the metadata row AND the underlying file from storage.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const row = await getApkById(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Delete the file first; if that fails we still remove the row.
  try {
    await storage.remove(row.storage_path);
  } catch (err) {
    console.error("[DELETE /api/apks/:id] storage remove failed", err);
  }

  await deleteApk(id);

  return NextResponse.json({ ok: true });
}
