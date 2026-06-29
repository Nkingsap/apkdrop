import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/db";
import { APK_BUCKET } from "@/lib/storage";

/**
 * POST /api/apks/upload-url
 * Generates a signed upload URL for direct client-to-Supabase upload.
 */
export async function POST(request: Request) {
  try {
    const { filename } = await request.json();
    if (!filename) {
      return NextResponse.json({ error: "Filename is required" }, { status: 400 });
    }

    // Build a collision-resistant storage key.
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const stamp = Date.now();
    const storagePath = `${stamp}-${safeName}`;

    // Get a signed upload URL from Supabase (valid for 15 minutes).
    const supabase = getSupabase();
    const { data, error } = await supabase.storage
      .from(APK_BUCKET)
      .createSignedUploadUrl(storagePath);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      uploadUrl: data.signedUrl,
      storagePath,
    });
  } catch (err) {
    console.error("[POST /api/apks/upload-url] failed", err);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 },
    );
  }
}
