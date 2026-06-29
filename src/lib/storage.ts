/**
 * Storage abstraction for APK files.
 *
 * Two interchangeable backends:
 *   1. Local filesystem  — used automatically in the sandbox / dev when no
 *      Supabase credentials are present. Files live in `storage/apks/` and are
 *      streamed back through the download API route.
 *   2. Supabase Storage  — used in production (Vercel) when the
 *      `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server) and
 *      `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars are set. Files live in the
 *      `apks` bucket and are served via signed URLs.
 *
 * The rest of the app only ever talks to the `storage` object exported below,
 * so switching environments requires no code changes — only env vars.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Logical bucket name used by both backends. */
export const APK_BUCKET = "apks";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** True when Supabase env vars are configured — switches the backend on. */
export const usingSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

/** Folder used by the local backend. Lives at the project root. */
const LOCAL_DIR = path.join(process.cwd(), "storage", APK_BUCKET);

// Lazily create a single Supabase client (server-side, service role key).
let _supabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!usingSupabase) {
    throw new Error("Supabase is not configured");
  }
  if (!_supabase) {
    _supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _supabase;
}

export interface UploadResult {
  /** Storage key / path the file was written to. */
  storagePath: string;
  /** File size in bytes. */
  size: number;
}

export const storage = {
  /**
   * Upload an APK file. Returns the storage path + size so it can be persisted
   * in the metadata table.
   */
  async upload(
    file: Blob | ArrayBuffer | Uint8Array,
    storagePath: string,
  ): Promise<UploadResult> {
    const bytes =
      file instanceof Uint8Array
        ? file
        : file instanceof ArrayBuffer
          ? new Uint8Array(file)
          : new Uint8Array(await file.arrayBuffer());

    if (usingSupabase) {
      const { error } = await getSupabase()
        .storage.from(APK_BUCKET)
        .upload(storagePath, bytes, {
          contentType: "application/vnd.android.package-archive",
          upsert: true,
        });
      if (error) throw error;
    } else {
      await fs.mkdir(LOCAL_DIR, { recursive: true });
      await fs.writeFile(path.join(LOCAL_DIR, storagePath), bytes);
    }

    return { storagePath, size: bytes.byteLength };
  },

  /**
   * Fetch the raw bytes of an APK. Used by the streaming download route for the
   * local backend. For Supabase we prefer {@link getPublicOrSignedUrl}.
   */
  async readBytes(storagePath: string): Promise<Uint8Array> {
    if (usingSupabase) {
      const { data, error } = await getSupabase()
        .storage.from(APK_BUCKET)
        .download(storagePath);
      if (error) throw error;
      return new Uint8Array(await data.arrayBuffer());
    }
    return fs.readFile(path.join(LOCAL_DIR, storagePath));
  },

  /**
   * Return a directly-downloadable URL for the file.
   * - Supabase: a signed URL valid for 1 hour (works with private buckets).
   * - Local:    null — caller should stream through the API route instead.
   */
  async getDownloadUrl(storagePath: string): Promise<string | null> {
    if (usingSupabase) {
      const { data, error } = await getSupabase()
        .storage.from(APK_BUCKET)
        .createSignedUrl(storagePath, 3600);
      if (error) throw error;
      return data.signedUrl;
    }
    return null;
  },

  /** Delete a file from the active backend. */
  async remove(storagePath: string): Promise<void> {
    if (usingSupabase) {
      const { error } = await getSupabase()
        .storage.from(APK_BUCKET)
        .remove([storagePath]);
      if (error) throw error;
    } else {
      try {
        await fs.unlink(path.join(LOCAL_DIR, storagePath));
      } catch (err: unknown) {
        // ignore "not found" — the DB row is the source of truth
        if (err instanceof Error && "code" in err && err.code === "ENOENT") {
          return;
        }
        throw err;
      }
    }
  },
};
