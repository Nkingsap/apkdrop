"use client";

import * as React from "react";
import { UploadCloud, FileArchive, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatFileSize, isApkFile } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface DropzoneProps {
  /** Currently selected file (controlled). */
  file: File | null;
  /** Called when a valid .apk is picked or dropped. */
  onFileSelected: (file: File) => void;
  /** Called when the user clears the current selection. */
  onFileCleared: () => void;
  /** Disable interaction while an upload is in progress. */
  disabled?: boolean;
  className?: string;
}

/**
 * Drag & drop / browse-file picker restricted to `.apk` files.
 *
 * Controlled component — the parent owns the selected `File` so it can be
 * submitted together with the release metadata in one request.
 */
export function Dropzone({
  file,
  onFileSelected,
  onFileCleared,
  disabled,
  className,
}: DropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const validateAndAccept = (incoming: File | undefined | null) => {
    if (!incoming) return;
    if (!isApkFile(incoming)) {
      setError("Only .apk files are allowed.");
      return;
    }
    setError(null);
    onFileSelected(incoming);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0];
    validateAndAccept(dropped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    validateAndAccept(e.target.files?.[0]);
    // reset so picking the same file twice still fires change
    if (inputRef.current) inputRef.current.value = "";
  };

  if (file) {
    return (
      <div className={cn("w-full", className)}>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <FileArchive className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(file.size)} · APK file
            </p>
          </div>
          {!disabled && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
              onClick={onFileCleared}
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-12 text-center transition-colors",
          dragOver
            ? "border-foreground/60 bg-muted/40"
            : "border-border hover:border-foreground/30 hover:bg-muted/30",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".apk,application/vnd.android.package-archive"
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium">
          <span className="text-foreground">Click to browse</span> or drag &amp;
          drop
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Only <code className="font-mono">.apk</code> files are accepted
        </p>
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
