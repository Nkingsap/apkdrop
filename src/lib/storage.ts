/**
 * Storage abstraction for APK files using Supabase Storage.
 *
 * All files live in the `apks` private bucket. Downloads are served via
 * signed URLs (valid for 1 hour).
 */

import { getSupabase } from "./db";

/** Bucket name in Supabase Storage. */
export const APK_BUCKET = "apks";

export interface UploadResult {
  /** Storage key / path the file was written to. */
  storagePath: string;
  /** File size in bytes. */
  size: number;
}

export const storage = {
  /**
   * Upload an APK file to Supabase Storage.
   * Returns the storage path + size so it can be persisted in the metadata table.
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

    const { error } = await getSupabase()
      .storage.from(APK_BUCKET)
      .upload(storagePath, bytes, {
        contentType: "application/vnd.android.package-archive",
        upsert: true,
      });
    if (error) throw error;

    return { storagePath, size: bytes.byteLength };
  },

  /**
   * Return a directly-downloadable signed URL for the file.
   * Valid for 1 hour. Works with private buckets.
   */
  async getDownloadUrl(storagePath: string): Promise<string> {
    const { data, error } = await getSupabase()
      .storage.from(APK_BUCKET)
      .createSignedUrl(storagePath, 3600);
    if (error) throw error;
    return data.signedUrl;
  },

  /** Delete a file from the Supabase Storage bucket. */
  async remove(storagePath: string): Promise<void> {
    const { error } = await getSupabase()
      .storage.from(APK_BUCKET)
      .remove([storagePath]);
    if (error) throw error;
  },
};
