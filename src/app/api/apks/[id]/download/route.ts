import { getApkById } from "@/lib/db";
import { storage } from "@/lib/storage";

/**
 * GET /api/apks/[id]/download
 *
 * Redirects to a fresh Supabase Storage signed URL for the file.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const row = await getApkById(id);
  if (!row) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const url = await storage.getDownloadUrl(row.storage_path);
    return Response.redirect(url, 302);
  } catch {
    return new Response("Download unavailable", { status: 502 });
  }
}
