/**
 * Converts a snake_case Supabase row to the camelCase `Apk` type used by
 * the frontend, optionally attaching a download URL.
 */

import type { ApkRow } from "./db";
import type { Apk } from "./types";

export function rowToApk(row: ApkRow, downloadUrl: string | null = null): Apk {
  return {
    id: row.id,
    title: row.title,
    version: row.version,
    description: row.description,
    filename: row.filename,
    storagePath: row.storage_path,
    size: row.size,
    mimeType: row.mime_type,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    downloadUrl,
  };
}
