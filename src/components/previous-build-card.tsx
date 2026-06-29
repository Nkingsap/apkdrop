"use client";

import * as React from "react";
import {
  Download,
  Calendar,
  HardDrive,
  FileArchive,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

import type { Apk } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatFileSize, formatUploadDate, timeAgo } from "@/lib/format";
import { ReleaseNotes } from "@/components/release-notes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PreviousBuildCardProps {
  apk: Apk;
  /** Index of this build in the overall list (1 = first previous build). */
  index?: number;
  /** When provided, a delete button is rendered and this is called on confirm. */
  onDelete?: (apk: Apk) => Promise<void> | void;
  className?: string;
}

/**
 * Compact card for an older build. Used in the homepage "Previous Builds"
 * grid and reused on the upload page's "manage existing builds" list (where
 * `onDelete` is wired up to remove a release).
 */
export function PreviousBuildCard({
  apk,
  index,
  onDelete,
  className,
}: PreviousBuildCardProps) {
  const [expanded, setExpanded] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const downloadHref = `/api/apks/${apk.id}/download`;
  const hasNotes = Boolean(apk.description?.trim());

  const handleDelete = async () => {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete(apk);
      toast.success(`Deleted ${apk.version}`);
    } catch {
      toast.error("Failed to delete build");
      setDeleting(false);
    }
  };

  return (
    <div
      className={cn(
        "group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-border/80",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-md font-mono text-xs"
            >
              {apk.version}
            </Badge>
            {typeof index === "number" && (
              <span className="text-[11px] text-muted-foreground">
                #{index + 1}
              </span>
            )}
          </div>
          <h3 className="truncate text-[15px] font-semibold tracking-tight">
            {apk.title}
          </h3>
        </div>

        {onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label={`Delete ${apk.version}`}
                disabled={deleting}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this build?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently removes <strong>{apk.title}</strong>{" "}
                  ({apk.version}) and its APK file. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Meta */}
      <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <FileArchive className="h-3 w-3" />
          <span className="truncate font-mono">{apk.filename}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <HardDrive className="h-3 w-3" />
          <span>{formatFileSize(apk.size)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3" />
          <span title={formatUploadDate(apk.createdAt)} suppressHydrationWarning>
            {timeAgo(apk.createdAt)}
          </span>
        </div>
      </dl>

      {/* Release notes (collapsible) */}
      {hasNotes && (
        <div className="mt-4 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>Release notes</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          {expanded && (
            <div className="mt-2">
              <ReleaseNotes content={apk.description} />
            </div>
          )}
        </div>
      )}

      {/* Download */}
      <div className="mt-4 pt-1">
        <Button asChild variant="outline" className="w-full text-sm font-medium">
          <a href={downloadHref}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </a>
        </Button>
      </div>
    </div>
  );
}
