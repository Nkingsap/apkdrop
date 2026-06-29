"use client";

import * as React from "react";
import {
  Download,
  Calendar,
  HardDrive,
  FileArchive,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Apk } from "@/lib/types";
import { formatFileSize, formatUploadDate, timeAgo } from "@/lib/format";
import { ReleaseNotes } from "@/components/release-notes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface LatestApkCardProps {
  apk: Apk;
  className?: string;
}

/**
 * Hero card shown at the top of the homepage for the most recent build.
 *
 * Shows title, version, metadata, release notes, and download action.
 */
export function LatestApkCard({ apk, className }: LatestApkCardProps) {
  // Universal, never-expiring download link (the route handles redirect).
  const downloadHref = `/api/apks/${apk.id}/download`;

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      {/* Subtle gradient accent in the corner */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-foreground/[0.04] to-transparent blur-2xl"
      />

      <div className="relative p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-8">
          {/* Info + actions */}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="gap-1 rounded-full bg-foreground text-background hover:bg-foreground/90"
              >
                <Sparkles className="h-3 w-3" />
                Latest build
              </Badge>
              <Badge
                variant="outline"
                className="rounded-full font-mono text-xs"
              >
                {apk.version}
              </Badge>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {apk.title}
            </h1>

            {/* Meta row */}
            <dl className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <FileArchive className="h-3.5 w-3.5" />
                <span className="truncate font-mono text-xs">{apk.filename}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HardDrive className="h-3.5 w-3.5" />
                <span>{formatFileSize(apk.size)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                <span title={formatUploadDate(apk.createdAt)} suppressHydrationWarning>
                  {timeAgo(apk.createdAt)}
                </span>
              </div>
            </dl>

            {/* Release notes */}
            <div className="mt-6 border-t border-border/60 pt-5">
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Release notes
              </h2>
              <ReleaseNotes content={apk.description} />
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-11 px-6 text-sm font-medium">
                <a href={downloadHref}>
                  <Download className="mr-2 h-4 w-4" />
                  Download APK
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
