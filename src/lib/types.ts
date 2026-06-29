/**
 * Shared client-facing type for an APK record.
 *
 * Maps from the snake_case Supabase row to a camelCase shape used by
 * React components.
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
  /** Supabase signed URL for direct download. */
  downloadUrl: string | null;
}

/** Shape returned by `GET /api/apks`. */
export interface ApkListResponse {
  apks: Apk[];
}
