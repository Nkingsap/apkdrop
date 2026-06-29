"use client";

import * as React from "react";
import {
  Download,
  Copy,
  Check,
  Calendar,
  HardDrive,
  FileArchive,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import type { Apk } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatFileSize, formatUploadDate, timeAgo } from "@/lib/format";
import { ApkQrCode } from "@/components/apk-qr-code";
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
 * Two-column layout on desktop:
 *   - left:  title, version, meta, release notes, download + copy actions
 *   - right: QR code so a phone can grab the build instantly
 *
 * Stacks vertically on mobile.
 */
export function LatestApkCard({ apk, className }: LatestApkCardProps) {
  const [copied, setCopied] = React.useState(false);
  const [origin, setOrigin] = React.useState("");

  React.useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
  }, []);

  // Universal, never-expiring download link (the route handles both backends).
  const downloadHref = `/api/apks/${apk.id}/download`;
  const absoluteDownloadUrl = `${origin}${downloadHref}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteDownloadUrl);
      setCopied(true);
      toast.success("Download link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      {/* Subtle gradient accent in the corner — keeps it minimal, not flashy. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-foreground/[0.04] to-transparent blur-2xl"
      />

      <div className="relative p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          {/* Left: info + actions */}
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
                <span title={formatUploadDate(apk.createdAt)}>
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
              <Button
                variant="outline"
                size="lg"
                onClick={handleCopyLink}
                className="h-11 px-5 text-sm font-medium"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy link
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right: QR code */}
          <div className="flex shrink-0 flex-col items-center gap-3 lg:items-end">
            <ApkQrCode apkId={apk.id} size={176} />
            <p className="max-w-[200px] text-center text-xs text-muted-foreground lg:text-right">
              Scan with your phone&apos;s camera to install directly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
