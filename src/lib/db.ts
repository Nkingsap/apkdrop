/**
 * Supabase client for server-side operations.
 *
 * Uses the service role key so it can bypass RLS and manage the `apks` table
 * and Storage bucket directly. Only used in API routes and server components.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    _supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _supabase;
}

/** Typed row shape matching the `apks` table in Supabase Postgres. */
export interface ApkRow {
  id: string;
  title: string;
  version: string;
  description: string;
  filename: string;
  storage_path: string;
  size: number;
  mime_type: string;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Convenience query helpers
// ---------------------------------------------------------------------------

/** Fetch all APKs ordered by newest first. */
export async function getAllApks(): Promise<ApkRow[]> {
  const { data, error } = await getSupabase()
    .from("apks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Fetch a single APK by id. */
export async function getApkById(id: string): Promise<ApkRow | null> {
  const { data, error } = await getSupabase()
    .from("apks")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Insert a new APK row and return it. */
export async function createApk(
  row: Omit<ApkRow, "id" | "created_at" | "updated_at">,
): Promise<ApkRow> {
  const { data, error } = await getSupabase()
    .from("apks")
    .insert(row)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Delete an APK row by id. */
export async function deleteApk(id: string): Promise<void> {
  const { error } = await getSupabase().from("apks").delete().eq("id", id);
  if (error) throw error;
}