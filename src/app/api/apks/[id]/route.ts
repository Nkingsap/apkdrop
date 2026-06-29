import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

/**
 * GET /api/apks/[id]
 * Returns a single APK record (handy for refresh-after-delete flows).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const apk = await db.apk.findUnique({ where: { id } });
  if (!apk) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ apk });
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
  const apk = await db.apk.findUnique({ where: { id } });
  if (!apk) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Delete the file first; if that fails we still remove the row so the UI
  // doesn't show a ghost entry, but we surface the storage error.
  try {
    await storage.remove(apk.storagePath);
  } catch (err) {
    console.error("[DELETE /api/apks/:id] storage remove failed", err);
  }

  await db.apk.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
