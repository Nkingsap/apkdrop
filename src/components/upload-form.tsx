"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Trash2,
  Package,
} from "lucide-react";
import { toast } from "sonner";

import type { Apk, ApkListResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Dropzone } from "@/components/dropzone";
import { PreviousBuildCard } from "@/components/previous-build-card";

interface UploadFormProps {
  /** Pre-rendered list from the server so the first paint isn't empty. */
  initialApks: Apk[];
}

/**
 * The entire interactive upload experience:
 *   - release-info form (title / version / description)
 *   - drag & drop file picker
 *   - upload with real progress (XHR) + success / error toasts
 *   - "existing builds" list with inline delete
 */
export function UploadForm({ initialApks }: UploadFormProps) {
  const router = useRouter();

  const [title, setTitle] = React.useState("");
  const [version, setVersion] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);

  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const [apks, setApks] = React.useState<Apk[]>(initialApks);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const refreshList = React.useCallback(async () => {
    try {
      const res = await fetch("/api/apks", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ApkListResponse;
      setApks(data.apks);
    } catch {
      /* non-fatal */
    }
  }, []);

  const canSubmit =
    !uploading &&
    title.trim().length > 0 &&
    version.trim().length > 0 &&
    file !== null;

  const resetForm = () => {
    setTitle("");
    setVersion("");
    setDescription("");
    setFile(null);
    setProgress(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please choose an APK file first.");
      return;
    }
    if (!title.trim() || !version.trim()) {
      toast.error("Title and version are required.");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // 1. Get signed upload URL from Next.js server
      const urlRes = await fetch("/api/apks/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name }),
      });

      if (!urlRes.ok) {
        const errData = await urlRes.json().catch(() => ({}));
        throw new Error(errData?.error || "Failed to generate upload URL");
      }

      const { uploadUrl, storagePath } = await urlRes.json();

      // 2. Upload file directly to Supabase Storage (shows real progress)
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl);
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/vnd.android.package-archive"
      );

      xhr.upload.addEventListener("progress", (ev) => {
        if (ev.lengthComputable) {
          setProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      });

      xhr.addEventListener("load", async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          // 3. Save release metadata to database
          try {
            const metaRes = await fetch("/api/apks", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: title.trim(),
                version: version.trim(),
                description,
                filename: file.name,
                storagePath,
                size: file.size,
              }),
            });

            setUploading(false);

            if (metaRes.ok) {
              const metaData = await metaRes.json();
              const savedVersion = metaData?.apk?.version || version.trim();
              toast.success(`Uploaded ${savedVersion} successfully`, {
                description: "It's now the latest build on the homepage.",
              });
              resetForm();
              refreshList();
              router.refresh();
            } else {
              const errData = await metaRes.json().catch(() => ({}));
              throw new Error(errData?.error || "Failed to save release metadata");
            }
          } catch (err: any) {
            setUploading(false);
            toast.error("Upload failed", {
              description: err?.message || "Failed to save build details.",
            });
          }
        } else {
          setUploading(false);
          toast.error("Upload failed", {
            description: "Failed to upload file to storage.",
          });
        }
      });

      xhr.addEventListener("error", () => {
        setUploading(false);
        toast.error("Network error", {
          description: "Couldn't reach the storage server. Please retry.",
        });
      });

      xhr.addEventListener("abort", () => {
        setUploading(false);
        toast.info("Upload cancelled");
      });

      xhr.send(file);
    } catch (err: any) {
      setUploading(false);
      toast.error("Upload failed", {
        description: err?.message || "Please try again.",
      });
    }
  };

  const handleDelete = async (apk: Apk) => {
    setDeletingId(apk.id);
    try {
      const res = await fetch(`/api/apks/${apk.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      toast.success(`Deleted ${apk.version}`);
      await refreshList();
      router.refresh();
    } catch {
      toast.error("Failed to delete build");
    } finally {
      setDeletingId(null);
    }
  };

  const busy = uploading || deletingId !== null;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      {/* Left column: upload form */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to homepage
        </Link>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Upload a new build
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add release notes and pick an APK. The new build becomes the latest
          release on the homepage.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Release information */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Release information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="APKDrop Beta 5"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={uploading}
                  maxLength={120}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="version">
                  Version <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="version"
                  placeholder="v1.3.2"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  disabled={uploading}
                  maxLength={40}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description / Release notes</Label>
              <Textarea
                id="description"
                placeholder={
                  "• Fixed login issue\n• Improved UI\n• Faster loading\n• Added dark mode"
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={uploading}
                rows={6}
                className="resize-y font-mono text-[13px] leading-relaxed"
              />
              <p className="text-xs text-muted-foreground">
                Tip: start lines with <code className="font-mono">•</code> to
                render them as bullet points.
              </p>
            </div>
          </div>

          {/* File picker */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              APK file
            </h2>
            <Dropzone
              file={file}
              onFileSelected={setFile}
              onFileCleared={() => setFile(null)}
              disabled={uploading}
            />

            {uploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading…
                  </span>
                  <span className="font-mono">{progress}%</span>
                </div>
                <Progress value={progress} className="h-1.5" />
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              disabled={!canSubmit}
              className="h-11 px-6 text-sm font-medium"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <UploadCloud className="mr-2 h-4 w-4" />
                  Publish build
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={resetForm}
              disabled={busy}
              className="h-11 text-sm font-medium"
            >
              Reset
            </Button>
          </div>
        </form>
      </div>

      {/* Right column: existing builds (manage / delete) */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Existing builds
          </h2>
          <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {apks.length}
          </span>
        </div>

        <Separator className="my-4" />

        {apks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No builds yet. Your uploads will appear here.
            </p>
          </div>
        ) : (
          <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {apks.map((apk, i) => (
              <div
                key={apk.id}
                className={cn(
                  "transition-opacity",
                  deletingId === apk.id && "pointer-events-none opacity-40",
                )}
              >
                <PreviousBuildCard
                  apk={apk}
                  index={i}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}

        {apks.length > 0 && (
          <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Trash2 className="mt-0.5 h-3 w-3 shrink-0" />
            Deleting a build removes its metadata and the APK file permanently.
          </p>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          After publishing, view it on the{" "}
          <Link
            href="/"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            homepage
          </Link>
          .
        </div>
      </aside>
    </div>
  );
}
