/**
 * Shared client-facing type for an APK record.
 *
 * Mirrors the Prisma `Apk` model but adds an optional `downloadUrl` that the
 * API layer attaches (a Supabase signed URL, or null when using local storage).
 */
export interface Apk {
  id: string;
  title: string;
  version: string;
  description: string;
  filename: string;
  storagePath: string;
  size: number;
  mimeType: string;
  createdAt: string;
  updatedAt: string;
  /** Supabase signed URL when available, otherwise null (use /api/.../download). */
  downloadUrl: string | null;
}

/** Shape returned by `GET /api/apks`. */
export interface ApkListResponse {
  apks: Apk[];
  supabase: boolean;
}
