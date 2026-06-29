import { db } from "@/lib/db";
import { storage, usingSupabase } from "@/lib/storage";

/**
 * GET /api/apks/[id]/download
 *
 * Streaming download route used by the *local* storage backend. When Supabase
 * is active the client is given a signed URL directly, so this route is rarely
 * hit in production — but we keep it functional as a universal fallback.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const apk = await db.apk.findUnique({ where: { id } });
  if (!apk) {
    return new Response("Not found", { status: 404 });
  }

  // In Supabase mode, redirect to a fresh signed URL.
  if (usingSupabase) {
    const url = await storage.getDownloadUrl(apk.storagePath);
    if (!url) return new Response("Download unavailable", { status: 502 });
    return Response.redirect(url, 302);
  }

  // Local mode: stream the raw bytes.
  let bytes: Uint8Array;
  try {
    bytes = await storage.readBytes(apk.storagePath);
  } catch {
    return new Response("File not found on disk", { status: 404 });
  }

  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": apk.mimeType,
      "Content-Length": String(bytes.byteLength),
      // Force a download with the original filename.
      "Content-Disposition": `attachment; filename="${apk.filename.replace(/"/g, "_")}"`,
      "Cache-Control": "no-store",
    },
  });
}
